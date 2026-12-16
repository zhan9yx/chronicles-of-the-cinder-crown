/**
 * @file src/content/packs/fauna/mastercraftPart1.js
 * Session 2 Voxel V3.2 Mastercraft (Wave W01 Carbon-03):
 * Part 1 / 2 articulated V3 wildlife rework (13 species) for `pack_c2_fauna_natural_wildlife`:
 *  1. `c2_fauna_tree_sparrow` (红褐麻雀 — `avian`, 20 bones, 4-fold wings, `0.006m`)
 *  2. `c2_fauna_pond_green_frog` (溪畔青蛙 — `quadruped`, 19 bones, `0.006m`)
 *  3. `c2_fauna_pine_red_squirrel` (松林红松鼠 — `quadruped`, 19 bones, grounded 4-paw stance, `0.0075m`)
 *  4. `c2_fauna_tidal_sand_crab` (潮间沙蟹 — `arachnid`, 25 bones, `0.0065m`)
 *  5. `c2_fauna_meadow_grey_hare` (草甸灰野兔 — `quadruped`, 19 bones, `0.0095m`)
 *  6. `c2_fauna_reed_mallard_duck` (芦苇绿头野鸭 — `avian`, 20 bones, 4-fold wings, `0.011m`)
 *  7. `c2_fauna_thicket_hedgehog` (灌丛小刺猬 — `quadruped`, 19 bones, `0.0065m`)
 *  8. `c2_fauna_speckled_farm_hen` (农庄芦花母鸡 — `avian`, 20 bones, 4-fold wings, `0.011m`)
 *  9. `c2_fauna_highland_wool_sheep` (高地绵羊 — `quadruped`, 19 bones, `0.015m`)
 * 10. `c2_fauna_forest_sika_deer` (林间梅花鹿 — `quadruped`, 20 bones, `0.015m`)
 * 11. `c2_fauna_bramble_wild_boar` (灌木野猪 — `quadruped`, 19 bones, `0.016m`)
 * 12. `c2_fauna_northern_grey_wolf` (北境灰狼 — `quadruped`, 19 bones, `0.016m`)
 * 13. `c2_fauna_mountain_brown_bear` (山林褐棕熊 — `quadruped`, 19 bones, `0.020m`)
 *
 * Strict hygiene: zero Unicode emoji, zero middle-dots, zero smooth geometry primitives.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { paint, strand, upgrade } from '../../../core/VoxelV3SurfaceCraft.js';

/* ============================================================================
 * Unified Global Bind-Pose Lattice Rig Helper (+Z Forward, +Y Up)
 * ========================================================================== */

function sweepLimb(g, samples, color, mat = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.9));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.max(0.8, a[3] + (b[3] - a[3]) * t),
        Math.max(0.8, a[4] + (b[4] - a[4]) * t),
        Math.max(0.8, a[5] + (b[5] - a[5]) * t),
        color,
        mat
      );
    }
  }
}

function stampVane(g, p0, p1, p2, fillCol, tipCol, rad = 0.95, mat = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.75));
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
      g.ellipsoid(px, py, pz, rad, rad, rad, isEdge ? tipCol : fillCol, mat);
    }
  }
}

function sealLocalGrid(g, ax, ay, az, coreMat) {
  const x0 = Math.max(0, Math.min(g.dimX - 2, Math.round(ax)));
  const y0 = Math.max(0, Math.min(g.dimY - 2, Math.round(ay)));
  const z0 = Math.max(0, Math.min(g.dimZ - 2, Math.round(az)));
  g.box(x0, y0, z0, x0 + 1, y0 + 1, z0 + 1, coreMat);

  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const seed = Math.round(ay) * S + Math.round(az) * X + Math.round(ax);
  const start = cells[seed] ? seed : y0 * S + z0 * X + x0;
  if (!cells[start]) return;

  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[start] = 1;
  q[tail++] = start;

  while (head < tail) {
    const cur = q[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
      vis[cur - 1] = 1;
      q[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
      vis[cur + 1] = 1;
      q[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) {
      vis[cur - X] = 1;
      q[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
      vis[cur + X] = 1;
      q[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) {
      vis[cur - S] = 1;
      q[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
      vis[cur + S] = 1;
      q[tail++] = cur + S;
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) cells[i] = 0;
  }
}

function createWorldRig(id, vs, archetype, ctx = {}, options = {}) {
  const { bone, complete } = rig(id, vs, archetype, ctx, options);
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn, sealMat = null) {
    const wx0 = Math.min(wBox[0], pivot[0] - 3);
    const wx1 = Math.max(wBox[1], pivot[0] + 3);
    const wy0 = Math.min(wBox[2], pivot[1] - 3);
    const wy1 = Math.max(wBox[3], pivot[1] + 3);
    const wz0 = Math.min(wBox[4], pivot[2] - 3);
    const wz1 = Math.max(wBox[5], pivot[2] + 3);

    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [pivot[0] - wx0, pivot[1] - wy0, pivot[2] - wz0];

    bone(name, parent, pivot, dims, anchor, (g) => {
      const wrap = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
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
            wrap(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = 1) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrap(c), m);
        },
        sweep(samples, c, m = 1) {
          sweepLimb(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrap(c),
            m
          );
        },
        line(pts, c, r = 1, m = 1) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrap(c),
            r,
            m
          );
        },
        vane(p0, p1, p2, fillC, tipC, rad = 0.95, m = 1) {
          stampVane(
            g,
            [p0[0] - wx0, p0[1] - wy0, p0[2] - wz0],
            [p1[0] - wx0, p1[1] - wy0, p1[2] - wz0],
            [p2[0] - wx0, p2[1] - wy0, p2[2] - wz0],
            wrap(fillC),
            wrap(tipC),
            rad,
            m
          );
        },
      };
      sculptFn(wg);
      if (sealMat) {
        sealLocalGrid(g, anchor[0], anchor[1], anchor[2], wrap(sealMat));
      }
    });
  }

  return { wBone, complete };
}

/**
 * Builds a 4-fold articulated avian wing chain (`shoulder -> inner -> wrist -> tip`)
 * spread in bind space so `ActionPose` folds it neatly against the flank at rest
 * and unfolds all 4 hinged panels with delayed phase lag during flight.
 */
function buildFourFoldAvianWing(wBone, s, side, cfg) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const { cuts, ridge, lead, chordAt, camber, minY, maxY, minZ, maxZ, sparMat, shadeFn } = cfg;
  for (let i = 0; i < 4; i += 1) {
    const uStart = cuts[i];
    const uEnd = cuts[i + 1];
    const boneName = `wing_${side}_${names[i]}`;
    const parentName = i === 0 ? 'torso' : `wing_${side}_${names[i - 1]}`;
    const pivot = [s * uStart, ridge(uStart), lead(uStart)];
    const xLo = s < 0 ? -uEnd - 3 : uStart - 3;
    const xHi = s < 0 ? -uStart + 3 : uEnd + 3;

    wBone(
      boneName,
      parentName,
      pivot,
      [xLo, xHi, minY, maxY, minZ, maxZ],
      (wg) => {
        for (let u = uStart - 1; u <= uEnd; u += 1) {
          const along = (u - uStart) / Math.max(1, uEnd - uStart);
          const top = ridge(u);
          const front = lead(u);
          const chord = chordAt(u, i, along);
          let prevY = top;
          for (let dz = 0; dz <= chord; dz += 1) {
            const frac = dz / Math.max(1, chord);
            const drop = Math.round(camber * (frac * 0.7 + 0.3 * Math.sin(Math.PI * frac)) * (0.4 + 0.6 * Math.sin(Math.PI * along)));
            const curY = top - drop;
            const yLo = Math.min(prevY, curY) - 1;
            const yHi = dz <= 1 ? Math.max(prevY, curY) + 1 : Math.max(prevY, curY);
            for (let yy = yLo; yy <= yHi; yy += 1) {
              const col = shadeFn(s * u, yy, front - dz, i, dz, chord, u);
              if (col != null) wg.set(s * u, yy, front - dz, col);
            }
            prevY = curY;
          }
        }
        wg.line(
          [
            [s * uStart, ridge(uStart), lead(uStart)],
            [s * uEnd, ridge(uEnd), lead(uEnd)],
          ],
          sparMat,
          1.2
        );
      },
      sparMat
    );
  }
}

/* ============================================================================
 * V3.2 Species Motion Profiles & Action Repertoires (Part 1 Target Species)
 * ========================================================================== */

const SPARROW_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 3.6,
  sway: 0.038,
  wingLag: 0.42,
  wingAsymmetry: 0.06,
  glideRatio: 0.22,
  tailLag: 0.48,
  crestLag: 0.18,
  curiosity: 0.36,
  breathHz: 1.1,
  breath: 0.003,
  idle: 'perch',
  windup: 0.2,
  strike: 0.11,
  recovery: 0.25,
});

const SPARROW_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'backstep',
  'graze',
  'attack_pounce',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const SQUIRREL_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 3.15,
  sway: 0.065,
  counter: 0.075,
  tailLag: 0.92,
  crestLag: 0.22,
  curiosity: 0.34,
  breathHz: 0.95,
  breath: 0.004,
  idle: 'forage',
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
});

const SQUIRREL_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_bite',
  'attack_pounce',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const DUCK_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 2.35,
  sway: 0.072,
  wingLag: 0.52,
  wingAsymmetry: 0.07,
  glideRatio: 0.38,
  tailLag: 0.56,
  crestLag: 0.28,
  curiosity: 0.22,
  breathHz: 0.58,
  breath: 0.005,
  idle: 'preen',
  windup: 0.32,
  strike: 0.16,
  recovery: 0.38,
});

const DUCK_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'swim',
  'dive',
  'surface',
  'backstep',
  'graze',
  'attack_wing_gust',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const HEN_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  strideHz: 2.65,
  sway: 0.064,
  wingLag: 0.48,
  wingAsymmetry: 0.11,
  glideRatio: 0.16,
  tailLag: 0.5,
  crestLag: 0.24,
  curiosity: 0.29,
  breathHz: 0.66,
  breath: 0.005,
  idle: 'forage',
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
});

const HEN_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'backstep',
  'graze',
  'attack_pounce',
  'attack_wing_gust',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const BOAR_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.92,
  sway: 0.058,
  counter: 0.085,
  tailLag: 0.52,
  crestLag: 0.26,
  curiosity: 0.16,
  breathHz: 0.54,
  breath: 0.008,
  idle: 'forage',
  windup: 0.46,
  strike: 0.18,
  recovery: 0.52,
});

const BOAR_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_charge',
  'attack_bite',
  'attack_stomp',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/* W12 Carbon-04 Species Motion Profiles & Action Repertoires (7 Part 1 Species) */

const FROG_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 2.9,
  sway: 0.082,
  counter: 0.06,
  tailLag: 0.28,
  crestLag: 0.16,
  curiosity: 0.24,
  breathHz: 1.05,
  breath: 0.008,
  idle: 'forage',
  windup: 0.18,
  strike: 0.1,
  recovery: 0.24,
});

const FROG_AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'backstep',
  'graze',
  'attack_pounce',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const HARE_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 3.05,
  sway: 0.056,
  counter: 0.072,
  tailLag: 0.44,
  crestLag: 0.34,
  curiosity: 0.42,
  breathHz: 0.92,
  breath: 0.005,
  idle: 'graze',
  windup: 0.2,
  strike: 0.12,
  recovery: 0.26,
});

const HARE_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_pounce',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const HEDGEHOG_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 2.55,
  sway: 0.068,
  counter: 0.048,
  tailLag: 0.3,
  crestLag: 0.2,
  curiosity: 0.28,
  breathHz: 0.84,
  breath: 0.004,
  idle: 'forage',
  windup: 0.26,
  strike: 0.14,
  recovery: 0.32,
});

const HEDGEHOG_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_bite',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const SHEEP_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.52,
  sway: 0.064,
  counter: 0.068,
  tailLag: 0.56,
  crestLag: 0.22,
  curiosity: 0.18,
  breathHz: 0.46,
  breath: 0.007,
  idle: 'graze',
  windup: 0.44,
  strike: 0.2,
  recovery: 0.52,
});

const SHEEP_AVAILABLE_ACTIONS = Object.freeze([
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const SIKA_DEER_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.48,
  sway: 0.052,
  counter: 0.088,
  tailLag: 0.48,
  crestLag: 0.28,
  curiosity: 0.32,
  breathHz: 0.48,
  breath: 0.006,
  idle: 'graze',
  windup: 0.54,
  strike: 0.2,
  recovery: 0.56,
});

const SIKA_DEER_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_charge',
  'attack_stomp',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const WOLF_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.88,
  sway: 0.078,
  counter: 0.092,
  tailLag: 1.08,
  crestLag: 0.26,
  curiosity: 0.26,
  breathHz: 0.64,
  breath: 0.007,
  idle: 'prowl',
  windup: 0.36,
  strike: 0.15,
  recovery: 0.42,
});

const WOLF_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const BEAR_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  strideHz: 1.18,
  sway: 0.088,
  counter: 0.074,
  tailLag: 0.36,
  crestLag: 0.2,
  curiosity: 0.15,
  breathHz: 0.36,
  breath: 0.011,
  idle: 'guard',
  windup: 0.62,
  strike: 0.24,
  recovery: 0.68,
});

const BEAR_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'graze',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_stomp',
  'attack_charge',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

/* ============================================================================
 * 1. `c2_fauna_tree_sparrow` (红褐麻雀 — `avian`, `0.006m`, 20 nodes, 4-fold wings)
 * Chestnut-russet crown, black cheek spot on white cheek patch, black throat bib,
 * streaked buff-brown mantle, 4-fold feathered wings, cocked tail & nimble claws.
 * ========================================================================== */

function buildTreeSparrow(id, ctx = {}) {
  const crown = paint('feather', 0x823d24);
  const mantle = paint('feather', 0x8f633e);
  const wingDark = paint('feather', 0x453123);
  const wingBar = paint('feather', 0xe6d7be);
  const belly = paint('feather', 0xdfd6c7);
  const cheekWhite = paint('feather', 0xf4f0e8);
  const bibBlack = paint('feather', 0x222021);
  const tarsus = paint('scale', 0xa6744c);

  const { wBone, complete } = createWorldRig(id, 0.006, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? SPARROW_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SPARROW_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'walk' || clip === 'run') {
        if (n.name === 'torso' || n.name === 'pelvis') {
          n.position.y += 0.006 * 2.2 * Math.abs(Math.sin(t * 11));
        }
        if (n.name === 'head') n.rotation.x += 0.14 * Math.sin(t * 11);
      } else if (clip === 'fly') {
        if (n.name.startsWith('tail')) n.rotation.x -= 0.18 + 0.08 * Math.sin(t * 5);
      }
    },
  });

  // Pelvis & rump (y = 14)
  wBone('pelvis', 'root', [0, 14, -4], [-9, 9, 8, 21, -12, 4], (wg) => {
    wg.ellipsoid(0, 14, -4, 6.2, 5.4, 6.5, (x, y, z) => (y < 13 ? belly(x, y, z) : mantle(x, y, z)));
    wg.ellipsoid(0, 15, 1, 2.2, 2.2, 2.2, mantle);
  });

  // Plump sparrow breast & streaked mantle torso (y = 16, z = 3)
  wBone('torso', 'pelvis', [0, 15, 1], [-10, 10, 9, 24, -5, 11], (wg) => {
    wg.ellipsoid(0, 16, 3, 7.2, 6.4, 7.5, (x, y, z) =>
      y < 15 && z > 2 ? belly(x, y, z) : Math.abs(x) % 3 === 0 && y > 17 ? wingDark(x, y, z) : mantle(x, y, z)
    );
    wg.ellipsoid(0, 17, 9, 4.2, 3.6, 2.5, bibBlack);
  });

  // Short feathered neck_0
  wBone('neck_0', 'torso', [0, 20, 7], [-7, 7, 16, 26, 3, 13], (wg) => {
    wg.sweep(
      [
        [0, 19, 6, 4.6, 4.2, 4.2],
        [0, 23, 9, 4.2, 4.0, 4.0],
      ],
      (x, y, z) => (z > 9 && y < 22 ? bibBlack(x, y, z) : crown(x, y, z))
    );
  });

  // Russet-crowned head with white cheeks, black ear-spot & upper seed-cracking beak
  wBone('head', 'neck_0', [0, 23, 9], [-8, 8, 19, 33, 4, 21], (wg) => {
    wg.ellipsoid(0, 25, 11, 5.2, 5.2, 5.6, (x, y, z) => {
      if (y >= 26) return crown(x, y, z);
      if (Math.abs(x) >= 3 && z >= 9 && z <= 14) return cheekWhite(x, y, z);
      if (z >= 14 && y <= 23) return bibBlack(x, y, z);
      return mantle(x, y, z);
    });
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.6, 24, 11, 1.4, 1.6, 1.8, bibBlack);
      wg.ellipsoid(s * 4.2, 26.5, 13.5, 1.4, 1.5, 1.5, 0x161416);
      wg.set(s * 5, 27, 14, 0xffffff);
    }
    wg.sweep(
      [
        [0, 25, 15, 2.4, 2.0, 1.8],
        [0, 24.5, 19, 1.1, 1.1, 1.4],
      ],
      0x2c2829
    );
  });

  // Lower mandible (`jaw`)
  wBone('jaw', 'head', [0, 23, 14], [-5, 5, 19, 26, 11, 20], (wg) => {
    wg.sweep(
      [
        [0, 23, 14, 2.2, 1.6, 1.8],
        [0, 23.4, 18, 1.1, 1.0, 1.4],
      ],
      0x3b3536
    );
  });

  // Four-fold articulated wings (`shoulder -> inner -> wrist -> tip`) with buff wing-bars
  const sparrowWingCfg = {
    cuts: [5, 9, 14, 19, 24],
    ridge: (u) => 19 + Math.round(1.6 * Math.sin(((u - 5) / 19) * Math.PI)),
    lead: (u) => 6 - Math.round(((u - 5) / 19) * 5),
    chordAt: (u) => Math.max(4, Math.round(10 - ((u - 5) / 19) * 5.2)),
    camber: 2,
    minY: 13,
    maxY: 24,
    minZ: -10,
    maxZ: 9,
    sparMat: mantle,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (foldIdx <= 1 && dz >= Math.floor(chord * 0.48) && dz <= Math.floor(chord * 0.68)) {
        return wingBar(wx, wy, wz);
      }
      if (foldIdx >= 2 || dz >= chord - 1) return wingDark(wx, wy, wz);
      return mantle(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldAvianWing(wBone, s, side, sparrowWingCfg);

    // Slender perching legs & 4-toed sparrow claws grounded evenly
    wBone(`leg_${side}_upper`, 'pelvis', [s * 3, 11, -1], [-9, 9, 4, 15, -6, 5], (wg) => {
      wg.sweep(
        [
          [s * 3, 11, -1, 2.1, 2.4, 2.2],
          [s * 3.5, 6, -2, 1.5, 1.6, 1.6],
        ],
        belly
      );
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 4, 6, -2], [-10, 10, 0, 10, -8, 8], (wg) => {
      wg.sweep(
        [
          [s * 3.8, 6, -2, 1.4, 1.4, 1.4],
          [s * 4, 1.5, 0, 1.2, 1.2, 1.2],
        ],
        tarsus
      );
      for (const tx of [-1.5, 0, 1.5]) {
        wg.line(
          [
            [s * 4, 1.5, 0],
            [s * 4 + tx, 1, 5],
          ],
          tarsus,
          1
        );
      }
      wg.line(
        [
          [s * 4, 1.5, 0],
          [s * 4, 1, -4],
        ],
        tarsus,
        1
      );
    });
  }

  // Cocked notched tail feathers (`tail_0` -> `tail_1`)
  wBone('tail_0', 'pelvis', [0, 15, -9], [-7, 7, 11, 21, -18, -5], (wg) => {
    wg.sweep(
      [
        [0, 15, -9, 3.4, 2.0, 2.2],
        [0, 17, -15, 3.8, 1.5, 2.2],
      ],
      mantle
    );
  });
  wBone('tail_1', 'tail_0', [0, 17, -15], [-8, 8, 13, 24, -25, -11], (wg) => {
    wg.ellipsoid(0, 17, -15, 2.5, 1.5, 1.8, mantle);
    for (const s of [-1, 1]) {
      wg.sweep(
        [
          [s * 1.5, 17, -15, 2.0, 1.2, 1.8],
          [s * 2.6, 20, -22, 1.8, 1.1, 1.8],
        ],
        wingDark
      );
    }
  });

  return complete();
}

/* ============================================================================
 * 2. `c2_fauna_pond_green_frog` (溪畔青蛙 — `quadruped`, `0.006m`, 19 nodes)
 * Upright sitting streamside frog (Y-span >= 29, height ~0.18m >= 0.14m):
 * glossy emerald skin with golden dorsal stripe & dark blotches, inflated cream
 * vocal sac (`jaw`), bulging gold-black eyes, bronze tympanum (`ear_L/R`),
 * and muscular Z-folded hind webbed jumping legs.
 * ========================================================================== */

function buildPondGreenFrog(id, ctx = {}) {
  const emeraldSkin = paint('glaze', 0x359c44);
  const darkSpot = paint('scale', 0x1e4a24);
  const goldStripe = paint('glaze', 0xe3c84b);
  const vocalCream = paint('plaster', 0xf0ead6);
  const bronzeDrum = paint('metal', 0x8f6d38);
  const webFoot = paint('glaze', 0x4ea847);

  const frogBack = (x, y, z) => {
    if (Math.abs(x) <= 1 && y >= 11) return goldStripe(x, y, z);
    if (y <= 8) return vocalCream(x, y, z);
    const patch = (Math.floor(x / 4) * 7 + Math.floor(z / 4) * 11) % 7 === 0;
    return patch ? darkSpot(x, y, z) : emeraldSkin(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.006, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? FROG_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? FROG_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (n.name === 'jaw') {
        const pulse = clip === 'graze' ? 0.45 + 0.25 * Math.sin(t * 9) : 0.12 * (1 + Math.sin(t * 4));
        n.rotation.x += pulse;
      }
      if ((clip === 'run' || clip === 'attack') && n.name.startsWith('leg_B')) {
        n.rotation.x += 0.32 * Math.sin(t * 9);
      }
    },
  });

  // Low crouching frog pelvis (y = 7, z = -7)
  wBone('pelvis', 'root', [0, 7, -7], [-11, 11, 1, 16, -16, 3], (wg) => {
    wg.ellipsoid(0, 8, -7, 7.8, 6.0, 7.5, frogBack);
    wg.ellipsoid(0, 11, 0, 4.0, 3.5, 3.0, frogBack);
  });

  // Inclined upright frog torso (rising from pelvis y=8 to chest y=15, z=2)
  wBone('torso', 'pelvis', [0, 11, -1], [-12, 12, 4, 22, -6, 11], (wg) => {
    wg.sweep(
      [
        [0, 10, -2, 8.2, 6.4, 5.5],
        [0, 14, 4, 7.8, 6.2, 6.0],
      ],
      frogBack
    );
    for (const s of [-1, 1]) {
      wg.line(
        [
          [s * 6, 12, -4],
          [s * 6, 17, 6],
        ],
        goldStripe,
        1
      );
    }
  });

  // Short muscular frog throat/neck (`neck_0`)
  wBone('neck_0', 'torso', [0, 16, 6], [-10, 10, 10, 24, 2, 13], (wg) => {
    wg.ellipsoid(0, 17, 7, 7.2, 5.2, 4.5, frogBack);
  });

  // Broad raised frog head with high-perched golden-rimmed black eyes (reaching y = 29!)
  wBone('head', 'neck_0', [0, 19, 9], [-12, 12, 14, 31, 4, 22], (wg) => {
    wg.sweep(
      [
        [0, 20, 9, 7.6, 4.8, 5.0],
        [0, 19, 16, 5.5, 3.6, 4.5],
      ],
      frogBack
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 25.5, 11.5, 3.4, 3.8, 3.6, goldStripe);
      wg.ellipsoid(s * 6.0, 25.8, 12.2, 2.2, 2.6, 2.6, 0x141814);
      wg.set(s * 7, 27, 13, 0xffffff);
      wg.set(s * 2, 20, 19, 0x182618);
    }
    // Sealed pharyngeal throat back-wall & upper oral palate
    wg.box(-4, 16, 8, 4, 19, 11, 0x4a2024);
    wg.box(-3, 17, 11, 3, 18, 16, 0x8f4048);
  });

  // Inflated creamy-white vocal sac, lower jaw, tongue & throat floor (`jaw`)
  wBone('jaw', 'head', [0, 15, 9], [-9, 9, 8, 20, 5, 20], (wg) => {
    wg.ellipsoid(0, 14, 13, 6.4, 4.6, 5.8, vocalCream);
    wg.box(-3, 15, 8, 3, 17, 11, 0x4a2024);
    wg.ellipsoid(0, 16.5, 13, 3.2, 1.2, 3.5, 0xd96b75);
  });

  // Sculpted bronze tympanum ear drums & post-ocular ridges (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 20, 8], [-13, 13, 16, 25, 4, 13], (wg) => {
      wg.ellipsoid(s * 7.5, 20, 8, 2.2, 2.8, 2.8, bronzeDrum);
      wg.ellipsoid(s * 8.2, 20, 8, 1.4, 1.8, 1.8, darkSpot);
    });

    wBone(`leg_F${side}_upper`, 'torso', [s * 7, 12, 5], [-15, 15, 5, 16, 1, 12], (wg) => {
      wg.sweep(
        [
          [s * 7, 12, 5, 2.6, 2.6, 2.6],
          [s * 9, 7, 8, 2.2, 2.2, 2.2],
        ],
        emeraldSkin
      );
    });
    wBone(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 9, 7, 8], [-16, 16, 0, 11, 4, 17], (wg) => {
      wg.sweep(
        [
          [s * 9, 7, 8, 2.0, 2.0, 2.0],
          [s * 8, 1.6, 11, 1.8, 1.6, 2.0],
        ],
        emeraldSkin
      );
      for (const off of [-2, 0, 2]) {
        wg.line(
          [
            [s * 8, 1.5, 11],
            [s * 8 + off, 1, 15],
          ],
          webFoot,
          1
        );
      }
    });

    wBone(`leg_B${side}_upper`, 'pelvis', [s * 7, 7, -8], [-19, 19, 3, 16, -15, 3], (wg) => {
      wg.sweep(
        [
          [s * 7, 7, -8, 3.2, 3.2, 3.2],
          [s * 13, 11, -1, 3.6, 3.8, 4.2],
        ],
        frogBack
      );
    });
    wBone(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 13, 10, -1], [-20, 20, 0, 14, -13, 11], (wg) => {
      wg.sweep(
        [
          [s * 13, 10, -1, 2.8, 2.8, 2.8],
          [s * 12, 2.2, -9, 2.2, 2.2, 2.4],
          [s * 13, 1.5, 2, 2.4, 1.5, 3.5],
        ],
        emeraldSkin
      );
      for (const off of [-2.5, 0, 2.5]) {
        wg.line(
          [
            [s * 13, 1.4, 1],
            [s * 13 + off, 1, 8],
          ],
          webFoot,
          1
        );
      }
    });
  }

  // Amphibian urostyle coccyx ridge & rear caudal fold (`tail_0` -> `tail_1` -> `tail_2`)
  wBone('tail_0', 'pelvis', [0, 7, -13], [-5, 5, 3, 11, -17, -10], (wg) => {
    wg.ellipsoid(0, 7, -14, 3.0, 2.4, 2.2, frogBack);
  });
  wBone('tail_1', 'tail_0', [0, 6, -15], [-5, 5, 2, 10, -19, -12], (wg) => {
    wg.ellipsoid(0, 6, -16, 2.4, 2.0, 2.0, emeraldSkin);
  });
  wBone('tail_2', 'tail_1', [0, 5, -17], [-4, 4, 1, 9, -21, -14], (wg) => {
    wg.ellipsoid(0, 5, -18, 1.8, 1.6, 1.8, darkSpot);
  });

  return complete();
}

/* ============================================================================
 * 3. `c2_fauna_pine_red_squirrel` (松林红松鼠 — `quadruped`, `0.0075m`, 19 nodes)
 * Grounded agile foraging forest squirrel: fiery chestnut-rufous fur, snow-white belly,
 * high lynx-like ear tufts, all four paws planted cleanly at y = 0 (`footGap === 0`),
 * and a giant S-curved plumed brush tail arching high over the back!
 * ========================================================================== */

function buildPineRedSquirrel(id, ctx = {}) {
  const rufous = paint('fur', 0xb84a24);
  const darkRusset = paint('fur', 0x7d2e16);
  const tailPlume = paint('fur', 0xc95a2b);
  const creamBelly = paint('fur', 0xf5ede0);
  const noseDark = paint('glaze', 0x261d1a);

  const squirrelCoat = (x, y, z) =>
    Math.abs(x) <= 3.5 && y <= 8 && z >= -4 ? creamBelly(x, y, z) : rufous(x, y, z);

  const { wBone, complete } = createWorldRig(id, 0.0075, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? SQUIRREL_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SQUIRREL_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (n.name.startsWith('tail_')) {
        n.rotation.x += 0.14 * Math.sin(t * (clip === 'run' ? 10 : 4));
      }
    },
  });

  // Rounded haunches (`pelvis`, y = 10, z = -5)
  wBone('pelvis', 'root', [0, 10, -5], [-10, 10, 3, 18, -13, 4], (wg) => {
    wg.ellipsoid(0, 10, -5, 6.8, 6.0, 6.8, squirrelCoat);
    wg.ellipsoid(0, 11, 1, 4.8, 4.4, 3.5, squirrelCoat);
  });

  // Arched agile foraging squirrel torso (`torso`, y = 11..13, z = 0..8)
  wBone('torso', 'pelvis', [0, 11, 0], [-10, 10, 5, 19, -4, 12], (wg) => {
    wg.sweep(
      [
        [0, 11, 0, 6.2, 5.4, 5.2],
        [0, 12, 7, 5.6, 5.2, 5.4],
      ],
      squirrelCoat
    );
  });

  wBone('neck_0', 'torso', [0, 14, 9], [-7, 7, 10, 21, 5, 15], (wg) => {
    wg.sweep(
      [
        [0, 13.5, 8.5, 4.8, 4.2, 3.8],
        [0, 17, 11.5, 4.3, 4.0, 3.8],
      ],
      (x, y, z) => (y < 14 && Math.abs(x) <= 3 ? creamBelly(x, y, z) : rufous(x, y, z))
    );
  });

  // Expressive raised rodent head with glossy black eyes & rounded cheeks
  wBone('head', 'neck_0', [0, 18, 12], [-8, 8, 14, 27, 7, 23], (wg) => {
    wg.ellipsoid(0, 19.5, 13.5, 5.0, 4.8, 5.4, rufous);
    wg.ellipsoid(0, 18, 18.2, 3.2, 2.8, 3.2, rufous);
    wg.ellipsoid(0, 18.5, 21, 1.5, 1.4, 1.5, noseDark);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.2, 20.5, 15.5, 1.5, 1.8, 1.8, 0x171313);
      wg.set(s * 5, 21, 16, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 16, 15], [-5, 5, 13, 20, 12, 22], (wg) => {
    wg.ellipsoid(0, 16.2, 17, 2.6, 1.8, 3.2, creamBelly);
    wg.box(-1, 17, 19, 1, 18, 20, 0xf7edd4);
  });

  // Tall pointed ears with winter rufous fur tufts (`ear_L/R`) & 4 grounded paws (`y = 0`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 23, 12], [-9, 9, 20, 33, 8, 16], (wg) => {
      wg.sweep(
        [
          [s * 4, 23, 12, 1.8, 2.0, 1.8],
          [s * 5.2, 28, 11, 1.4, 2.2, 1.4],
          [s * 5.8, 31, 10, 0.9, 1.6, 0.9],
        ],
        darkRusset
      );
    });

    // Grounded nimble forelimbs (`leg_FL/FR`, sole planted on y = 0)
    wBone(`leg_F${side}_upper`, 'torso', [s * 5, 10, 7], [-10, 10, 3, 14, 3, 12], (wg) => {
      wg.sweep(
        [
          [s * 5, 10, 7, 2.2, 2.6, 2.3],
          [s * 5, 5, 8, 1.8, 1.9, 2.0],
        ],
        rufous
      );
    });
    wBone(
      `leg_F${side}_lower`,
      `leg_F${side}_upper`,
      [s * 5, 5, 8],
      [-10, 10, 0, 9, 4, 15],
      (wg) => {
        wg.sweep(
          [
            [s * 5, 5, 8, 1.7, 1.7, 1.8],
            [s * 5, 1.5, 10, 1.7, 1.4, 2.3],
          ],
          darkRusset
        );
        wg.box(s * 5 - 1, 0, 8, s * 5 + 1, 1, 12, darkRusset);
      },
      darkRusset
    );

    // Grounded muscular hind legs & long squirrel feet (`leg_BL/BR`, sole planted on y = 0)
    wBone(`leg_B${side}_upper`, 'pelvis', [s * 6, 10, -5], [-12, 12, 3, 15, -10, 2], (wg) => {
      wg.sweep(
        [
          [s * 6, 10, -5, 2.8, 3.6, 3.4],
          [s * 6.5, 5, -2, 2.2, 2.4, 2.4],
        ],
        rufous
      );
    });
    wBone(
      `leg_B${side}_lower`,
      `leg_B${side}_upper`,
      [s * 6, 5, -2],
      [-12, 12, 0, 9, -6, 8],
      (wg) => {
        wg.sweep(
          [
            [s * 6.2, 5, -2, 1.9, 1.9, 2.0],
            [s * 6.2, 1.5, 2, 2.0, 1.4, 3.4],
          ],
          darkRusset
        );
        wg.box(s * 6 - 1, 0, -1, s * 6 + 1, 1, 5, darkRusset);
      },
      darkRusset
    );
  }

  // Giant S-curved plumed squirrel brush tail rising high over the back (`tail_0..2`, up to y = 43!)
  wBone('tail_0', 'pelvis', [0, 10, -10], [-9, 9, 5, 24, -21, -6], (wg) => {
    wg.sweep(
      [
        [0, 10, -10, 3.6, 3.6, 3.4],
        [0, 18, -16, 5.8, 5.6, 5.6],
      ],
      tailPlume
    );
  });
  wBone('tail_1', 'tail_0', [0, 18, -16], [-10, 10, 15, 36, -25, -9], (wg) => {
    wg.sweep(
      [
        [0, 18, -16, 5.8, 5.5, 5.5],
        [0, 31, -18, 6.8, 6.8, 6.4],
      ],
      (x, y, z) => (Math.abs(x) > 4 ? creamBelly(x, y, z) : tailPlume(x, y, z))
    );
  });
  wBone('tail_2', 'tail_1', [0, 31, -18], [-10, 10, 28, 44, -23, -7], (wg) => {
    wg.sweep(
      [
        [0, 31, -18, 6.4, 6.0, 5.8],
        [0, 40, -13, 5.2, 4.8, 5.2],
      ],
      (x, y, z) => (y > 38 ? darkRusset(x, y, z) : tailPlume(x, y, z))
    );
  });

  return complete();
}

/* ============================================================================
 * 4. `c2_fauna_tidal_sand_crab` (潮间沙蟹 — `arachnid`, `0.0065m`, 25 nodes)
 * Mottled golden-sand serrated fan carapace, tall erect black-pearl eyestalks,
 * raised orange-to-ivory defensive pincer chelipeds (reaching y = 30 -> ~0.195m!),
 * and 8 two-segment walking legs with alternating sideways scuttle gait.
 * ========================================================================== */


const SAND_CRAB_MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  strideHz: 2.35,
  sway: 0.088,
  lateral: 0.072,
  counter: 0.048,
  tailLag: 0.42,
  crestLag: 0.24,
  curiosity: 0.26,
  breathHz: 0.62,
  breath: 0.011,
  idle: 'forage',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
});

const SAND_CRAB_AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

function buildTidalSandCrab(id, ctx = {}) {
  const carapaceSand = paint('scale', 0xc9964c);
  const carapaceMottle = paint('scale', 0x7d4e26);
  const bellyShell = paint('plaster', 0xede2cb);
  const clawOrange = paint('glaze', 0xdf6426);
  const clawIvory = paint('glaze', 0xf5eee0);
  const legAmber = paint('scale', 0xb87b38);

  const shellPaint = (x, y, z) => {
    if (y <= 9) return bellyShell(x, y, z);
    const spot = (Math.floor(x / 3) * 5 + Math.floor(z / 3) * 7) % 5 === 0;
    return spot ? carapaceMottle(x, y, z) : carapaceSand(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0065, 'arachnid', ctx, {
    motionProfile: ctx.motionProfile ?? SAND_CRAB_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SAND_CRAB_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const atk = clip === 'attack' ? Math.pow((1 - Math.cos(5 * t)) * 0.5, 2) : 0;
      if (clip === 'scuttle' || clip === 'walk' || clip === 'run') {
        const sp = clip === 'run' ? 12 : 8;
        if (n.name === 'torso' || n.name === 'pelvis') {
          n.position.x += 0.0065 * 2.8 * Math.sin(t * sp);
        }
        if (n.name.startsWith('leg_')) {
          const idx = Number(n.name[5] || 1);
          const alt = idx % 2 === 0 ? Math.PI : 0;
          n.rotation.z = n.side * 0.34 * Math.sin(t * sp + alt);
        }
      }
      if (n.name.startsWith('arm_')) {
        n.rotation.x += 0.42 * atk + 0.06 * Math.sin(t * 3 + n.side);
        n.rotation.z += n.side * (0.18 * atk);
      }
      if (n.name.startsWith('eye_')) {
        n.rotation.z = n.side * 0.08 * Math.sin(t * 3.5);
      }
    },
  });

  // Tucked ventral pleon abdomen (`pelvis`, y = 9, z = -7)
  wBone('pelvis', 'root', [0, 9, -6], [-12, 12, 5, 16, -14, 1], (wg) => {
    wg.ellipsoid(0, 10, -7, 8.5, 3.6, 5.5, bellyShell);
    wg.ellipsoid(0, 12, -2, 6.0, 3.0, 3.0, shellPaint);
  });

  // Broad serrated fan-shaped cephalothorax carapace (`torso`, y = 8..19)
  wBone('torso', 'pelvis', [0, 12, -2], [-20, 20, 6, 21, -12, 14], (wg) => {
    wg.ellipsoid(0, 13, 1, 15.5, 5.4, 10.5, shellPaint);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i += 1) {
        wg.ellipsoid(s * (12 + i * 1.3), 13, 8 - i * 3, 2.2, 1.5, 1.8, carapaceMottle);
      }
    }
    // Sealed buccal oral cavity: dark pharyngeal back-wall, inner palate, chitin maxilliped plates & mandible teeth
    wg.box(-4, 9, 8, 4, 13, 10, 0x38191d);
    wg.box(-3, 10, 10, 3, 12, 11, 0x8e3c42);
    wg.box(-4, 9, 11, -2, 13, 11, bellyShell);
    wg.box(2, 9, 11, 4, 13, 11, bellyShell);
    wg.box(-1, 10, 11, 1, 12, 11, clawIvory);
  });

  // Tall erect periscope eyestalks (`eye_L`, `eye_R`, reaching y = 26!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`eye_${side}`, 'torso', [s * 4, 16, 9], [-10, 10, 14, 28, 5, 14], (wg) => {
      wg.sweep(
        [
          [s * 4, 16, 9, 1.6, 1.6, 1.6],
          [s * 5, 24, 10, 1.4, 1.4, 1.4],
        ],
        carapaceSand
      );
      wg.ellipsoid(s * 5, 25.5, 10.5, 2.0, 2.2, 2.0, 0x121417);
      wg.set(s * 5 + s, 26, 12, 0xffffff);
    });

    // Raised defensive cheliped arms (`arm_L/R_upper` -> `arm_L/R_lower`, reaching y = 30!)
    const big = s > 0 ? 1.15 : 0.95;
    wBone(`arm_${side}_upper`, 'torso', [s * 11, 13, 8], [-24, 24, 9, 25, 4, 19], (wg) => {
      wg.sweep(
        [
          [s * 11, 13, 8, 2.6, 2.4, 2.6],
          [s * 16, 20, 14, 2.8, 2.6, 2.8],
        ],
        clawOrange
      );
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 16, 20, 14], [-26, 26, 16, 32, 9, 25], (wg) => {
      wg.sweep(
        [
          [s * 16, 20, 14, 3.0 * big, 2.8 * big, 3.0 * big],
          [s * 14, 25, 18, 3.8 * big, 3.4 * big, 3.6 * big],
        ],
        clawOrange
      );
      wg.sweep(
        [
          [s * 13, 26, 18, 2.2 * big, 2.0 * big, 2.2 * big],
          [s * 9, 29.5, 20, 1.2, 1.3, 1.4],
        ],
        clawIvory
      );
      wg.sweep(
        [
          [s * 13, 23.5, 18, 2.0 * big, 1.8 * big, 2.0 * big],
          [s * 9, 25, 20, 1.2, 1.2, 1.3],
        ],
        clawIvory
      );
    });

    // Four pairs of articulated walking legs (`leg_L1..L4`, `leg_R1..R4`) planted on y = 0..1
    const legSpecs = [
      { idx: 1, z0: 5, zMid: 8, zTip: 10, spanX: 23 },
      { idx: 2, z0: 1, zMid: 2, zTip: 3, spanX: 26 },
      { idx: 3, z0: -3, zMid: -4, zTip: -5, spanX: 25 },
      { idx: 4, z0: -7, zMid: -10, zTip: -13, spanX: 21 },
    ];
    for (const ls of legSpecs) {
      const kUp = `leg_${side}${ls.idx}_upper`;
      const kLo = `leg_${side}${ls.idx}_lower`;
      wBone(kUp, 'torso', [s * 13, 11, ls.z0], [-28, 28, 7, 19, ls.z0 - 7, ls.z0 + 7], (wg) => {
        wg.sweep(
          [
            [s * 13, 11, ls.z0, 2.1, 2.0, 2.1],
            [s * (ls.spanX - 4), 15, ls.zMid, 1.9, 1.9, 1.9],
          ],
          legAmber
        );
      });
      wBone(kLo, kUp, [s * (ls.spanX - 4), 15, ls.zMid], [-30, 30, 0, 18, ls.zTip - 6, ls.zMid + 6], (wg) => {
        wg.sweep(
          [
            [s * (ls.spanX - 4), 15, ls.zMid, 1.8, 1.8, 1.8],
            [s * ls.spanX, 7, ls.zTip, 1.5, 1.5, 1.5],
            [s * (ls.spanX - 1), 1.2, ls.zTip, 1.2, 1.2, 1.2],
          ],
          (x, y, z) => (y < 4 ? carapaceMottle(x, y, z) : legAmber(x, y, z))
        );
      });
    }
  }

  return complete();
}

/* ============================================================================
 * 5. `c2_fauna_meadow_grey_hare` (草甸灰野兔 — `quadruped`, `0.0095m`, 19 nodes)
 * Agouti grey-buff mottled fur, snowy belly & cotton-puff tail, extra-long black-tipped
 * upright hare ears (reaching y = 52!), pink Y-nose, and powerful bounding hind legs.
 * ========================================================================== */

function buildMeadowGreyHare(id, ctx = {}) {
  const agoutiGrey = paint('fur', 0x8a8277);
  const agoutiBuff = paint('fur', 0xa8967e);
  const bellySnow = paint('fur', 0xf2eee6);
  const earBlack = paint('fur', 0x242224);
  const innerEarPink = paint('silk', 0xdba6a0);

  const hareCoat = (x, y, z) => {
    if (y < 14 || (Math.abs(x) < 3.5 && z > 6 && y < 25)) return bellySnow(x, y, z);
    return (x + z) % 5 < 2 ? agoutiBuff(x, y, z) : agoutiGrey(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0095, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? HARE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? HARE_AVAILABLE_ACTIONS,
  });

  // Powerful arched hindquarters (`pelvis`, y = 16, z = -7)
  wBone('pelvis', 'root', [0, 16, -7], [-11, 11, 8, 26, -17, 3], (wg) => {
    wg.ellipsoid(0, 17, -7, 7.6, 7.6, 8.2, hareCoat);
    wg.ellipsoid(0, 18, 0, 5.5, 5.2, 3.5, hareCoat);
  });

  // Supple hare ribcage (`torso`, y = 19, z = 4)
  wBone('torso', 'pelvis', [0, 18, 0], [-10, 10, 10, 28, -4, 13], (wg) => {
    wg.sweep(
      [
        [0, 18, -1, 6.8, 6.5, 5.8],
        [0, 21, 7, 6.0, 6.0, 6.2],
      ],
      hareCoat
    );
  });

  wBone('neck_0', 'torso', [0, 24, 9], [-7, 7, 19, 32, 4, 15], (wg) => {
    wg.sweep(
      [
        [0, 23, 8, 5.0, 4.8, 4.5],
        [0, 28, 11, 4.5, 4.4, 4.2],
      ],
      hareCoat
    );
  });

  // Alert hare head with large lateral amber-brown eyes & pink cleft nose
  wBone('head', 'neck_0', [0, 29, 11], [-8, 8, 24, 38, 6, 24], (wg) => {
    wg.ellipsoid(0, 31, 13, 5.0, 5.0, 6.0, agoutiGrey);
    wg.ellipsoid(0, 29.5, 18, 3.4, 3.2, 3.8, agoutiBuff);
    wg.ellipsoid(0, 30, 21.5, 1.5, 1.3, 1.4, innerEarPink);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.4, 32, 14, 1.5, 2.0, 2.0, 0x2b1e16);
      wg.set(s * 5, 33, 15, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 27, 14], [-5, 5, 24, 30, 11, 22], (wg) => {
    wg.ellipsoid(0, 27, 17, 2.6, 1.8, 3.4, bellySnow);
  });

  // Signature tall black-tipped hare ears (`ear_L`, `ear_R`, y = 34..52!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 3, 35, 11], [-10, 10, 32, 54, 4, 15], (wg) => {
      wg.sweep(
        [
          [s * 3, 35, 11, 2.0, 2.2, 1.8],
          [s * 4.8, 44, 9, 2.3, 3.0, 1.5],
          [s * 5.6, 51, 8, 1.5, 2.2, 1.2],
        ],
        (x, y, z) => (y >= 47 ? earBlack(x, y, z) : z > 9 ? innerEarPink(x, y, z) : agoutiGrey(x, y, z))
      );
    });

    wBone(`leg_F${side}_upper`, 'torso', [s * 4, 16, 8], [-9, 9, 7, 20, 4, 13], (wg) => {
      wg.sweep(
        [
          [s * 4, 16, 8, 2.2, 2.8, 2.4],
          [s * 4, 9, 9, 1.7, 1.8, 1.8],
        ],
        agoutiGrey
      );
    });
    wBone(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 4, 9, 9], [-9, 9, 0, 12, 5, 16], (wg) => {
      wg.sweep(
        [
          [s * 4, 9, 9, 1.6, 1.6, 1.6],
          [s * 4, 1.5, 10, 1.6, 1.4, 2.4],
        ],
        bellySnow
      );
    });

    wBone(`leg_B${side}_upper`, 'pelvis', [s * 6, 15, -7], [-12, 12, 5, 20, -13, 1], (wg) => {
      wg.sweep(
        [
          [s * 6, 15, -7, 3.0, 4.2, 4.0],
          [s * 6.5, 7, -4, 2.3, 2.4, 2.6],
        ],
        agoutiGrey
      );
    });
    wBone(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 6, 7, -4], [-12, 12, 0, 11, -9, 8], (wg) => {
      wg.sweep(
        [
          [s * 6.2, 7, -4, 2.0, 2.0, 2.0],
          [s * 6.2, 2, -6, 1.8, 1.8, 2.0],
          [s * 6.2, 1.5, 3, 2.0, 1.4, 4.2],
        ],
        bellySnow
      );
    });
  }

  // Upturned snow-white & dark-topped cotton-puff hare scut tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 17, -14], [-6, 6, 13, 23, -20, -11], (wg) => {
    wg.ellipsoid(0, 18, -16, 3.2, 3.2, 3.0, bellySnow);
  });
  wBone('tail_1', 'tail_0', [0, 19, -17], [-6, 6, 15, 26, -22, -13], (wg) => {
    wg.ellipsoid(0, 20, -18, 3.0, 3.2, 2.6, (x, y, z) => (y > 21 ? earBlack(x, y, z) : bellySnow(x, y, z)));
  });
  wBone('tail_2', 'tail_1', [0, 22, -18], [-5, 5, 18, 28, -23, -14], (wg) => {
    wg.ellipsoid(0, 23, -19, 2.2, 2.4, 2.0, bellySnow);
  });

  return complete();
}

/* ============================================================================
 * 6. `c2_fauna_reed_mallard_duck` (芦苇绿头野鸭 — `avian`, `0.011m`, 20 nodes, 4-fold wings)
 * Iridescent emerald-green drake head & neck, crisp white neck collar, rich
 * chestnut breast, silver-grey flanks, 4-fold royal-blue speculum wings, bright
 * yellow flat duck bill, orange webbed feet & curled black drake tail feather.
 * ========================================================================== */

function buildReedMallardDuck(id, ctx = {}) {
  const emeraldHead = paint('glaze', 0x167848);
  const chestnutBreast = paint('feather', 0x7a3824);
  const greyFlank = paint('feather', 0xc8c5bd);
  const darkBack = paint('feather', 0x5c5349);
  const blueSpeculum = paint('glaze', 0x2255b8);
  const whiteTrim = paint('feather', 0xf5f4ef);
  const billYellow = paint('glaze', 0xe8b830);
  const webOrange = paint('scale', 0xd96e26);
  const curlBlack = paint('feather', 0x1d2024);

  const { wBone, complete } = createWorldRig(id, 0.011, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? DUCK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? DUCK_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if (clip === 'walk' && (n.name === 'torso' || n.name === 'pelvis')) {
        n.rotation.z = 0.09 * Math.sin(t * 7);
      }
    },
  });

  // Buoyant boat-shaped hindquarters (`pelvis`, y = 14, z = -6)
  wBone('pelvis', 'root', [0, 14, -6], [-11, 11, 7, 23, -17, 3], (wg) => {
    wg.ellipsoid(0, 15, -6, 8.2, 6.2, 9.2, (x, y, z) => (y > 17 ? darkBack(x, y, z) : greyFlank(x, y, z)));
    wg.ellipsoid(0, 16, 1, 5.0, 4.5, 3.0, greyFlank);
  });

  // Full rounded waterfowl torso with chestnut drake breast (`torso`, y = 16, z = 5)
  wBone('torso', 'pelvis', [0, 15, 0], [-12, 12, 8, 25, -5, 16], (wg) => {
    wg.ellipsoid(0, 16, 5, 9.0, 6.8, 9.8, (x, y, z) => {
      if (z >= 7) return chestnutBreast(x, y, z);
      if (y >= 19) return darkBack(x, y, z);
      return greyFlank(x, y, z);
    });
  });

  // S-curved drake neck with crisp snow-white neck band (`neck_0`)
  wBone('neck_0', 'torso', [0, 20, 11], [-7, 7, 17, 34, 6, 18], (wg) => {
    wg.sweep(
      [
        [0, 20, 11, 4.8, 4.5, 4.6],
        [0, 25, 13, 4.0, 4.0, 4.0],
        [0, 31, 13, 3.8, 3.8, 3.8],
      ],
      (x, y, z) => (y >= 23 && y <= 25 ? whiteTrim(x, y, z) : y > 25 ? emeraldHead(x, y, z) : chestnutBreast(x, y, z))
    );
  });

  // Iridescent emerald drake head & flat yellow upper spatulate bill (`head`)
  wBone('head', 'neck_0', [0, 31, 13], [-8, 8, 28, 42, 7, 28], (wg) => {
    wg.ellipsoid(0, 35, 14, 4.8, 4.8, 5.6, emeraldHead);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.1, 36, 15.5, 1.3, 1.5, 1.5, 0x181412);
      wg.set(s * 5, 37, 16, 0xffffff);
    }
    wg.sweep(
      [
        [0, 34, 18, 3.0, 1.6, 2.2],
        [0, 33.4, 25, 2.8, 1.2, 2.2],
      ],
      (x, y, z) => (z >= 25 ? curlBlack(x, y, z) : billYellow(x, y, z))
    );
  });

  // Flat lower yellow duck bill (`jaw`)
  wBone('jaw', 'head', [0, 32, 18], [-6, 6, 29, 35, 15, 27], (wg) => {
    wg.sweep(
      [
        [0, 32.2, 18, 2.6, 1.1, 2.0],
        [0, 32.0, 24, 2.4, 1.0, 2.0],
      ],
      billYellow
    );
  });

  // Four-fold waterfowl wings featuring royal-blue white-bordered speculum (`shoulder -> inner -> wrist -> tip`)
  const duckWingCfg = {
    cuts: [7, 14, 21, 28, 35],
    ridge: (u) => 19 + Math.round(2.4 * Math.sin(((u - 7) / 28) * Math.PI)),
    lead: (u) => 8 - Math.round(((u - 7) / 28) * 7),
    chordAt: (u) => Math.max(4, Math.round(13 - ((u - 7) / 28) * 7.5)),
    camber: 3,
    minY: 12,
    maxY: 25,
    minZ: -12,
    maxZ: 11,
    sparMat: darkBack,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (foldIdx === 1) {
        if (dz === Math.floor(chord * 0.36) || dz === chord - 1) return whiteTrim(wx, wy, wz);
        if (dz > Math.floor(chord * 0.36) && dz < chord - 1) return blueSpeculum(wx, wy, wz);
      }
      if (foldIdx >= 2) {
        return dz >= chord - 1 ? greyFlank(wx, wy, wz) : darkBack(wx, wy, wz);
      }
      return darkBack(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldAvianWing(wBone, s, side, duckWingCfg);

    // Orange webbed duck legs & broad paddles grounded evenly
    wBone(`leg_${side}_upper`, 'pelvis', [s * 4, 10, -3], [-10, 10, 4, 14, -8, 3], (wg) => {
      wg.sweep(
        [
          [s * 4, 10, -3, 2.4, 2.8, 2.4],
          [s * 4.5, 5.5, -2, 1.7, 1.8, 1.8],
        ],
        greyFlank
      );
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 4, 5, -2], [-11, 11, 0, 9, -7, 9], (wg) => {
      wg.sweep(
        [
          [s * 4.5, 5.5, -2, 1.5, 1.5, 1.5],
          [s * 4.5, 1.5, 0, 1.5, 1.4, 1.5],
        ],
        webOrange
      );
      wg.vane([s * 4.5, 1.2, -1], [s * 4.5 - 3, 1.2, 6], [s * 4.5 + 3, 1.2, 6], webOrange, webOrange, 0.9);
    });
  }

  // Pointed white-edged tail fan & curled black drake tail-feather (`tail_0 -> tail_1`)
  wBone('tail_0', 'pelvis', [0, 16, -14], [-8, 8, 12, 22, -22, -10], (wg) => {
    wg.sweep(
      [
        [0, 16, -14, 5.2, 2.4, 2.6],
        [0, 18, -19, 4.0, 2.0, 2.4],
      ],
      (x, y, z) => (Math.abs(x) > 3 ? whiteTrim(x, y, z) : curlBlack(x, y, z))
    );
  });
  wBone('tail_1', 'tail_0', [0, 18, -19], [-7, 7, 15, 26, -27, -15], (wg) => {
    wg.sweep(
      [
        [0, 18, -19, 3.0, 1.8, 2.2],
        [0, 22, -24, 1.8, 1.8, 2.0],
        [0, 24, -21, 1.4, 1.5, 1.5],
      ],
      curlBlack
    );
  });

  return complete();
}

/* ============================================================================
 * 7. `c2_fauna_thicket_hedgehog` (灌丛小刺猬 — `quadruped`, `0.0065m`, 19 nodes)
 * Domed thicket hedgehog (Y-span >= 31, height ~0.20m >= 0.14m):
 * wet black pointed truffle snout, warm buff-cream face & belly fur, nimble digging
 * paws, and a dense 3D dome of dark-umber & ivory-tipped layered dorsal quills!
 * ========================================================================== */

function buildThicketHedgehog(id, ctx = {}) {
  const quillDark = paint('scale', 0x453224);
  const quillBand = paint('thatch', 0xd6c3a3);
  const quillMid = paint('fur', 0x73563c);
  const faceBuff = paint('fur', 0xc9ab84);
  const bellySoft = paint('fur', 0xe8d9be);
  const pawBrown = paint('scale', 0x6e4e38);

  const { wBone, complete } = createWorldRig(id, 0.0065, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? HEDGEHOG_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? HEDGEHOG_AVAILABLE_ACTIONS,
  });

  // Domed rear spine mantle (`pelvis`, y = 12, z = -6, quills rising to y = 30!)
  wBone('pelvis', 'root', [0, 11, -6], [-16, 16, 4, 32, -18, 4], (wg) => {
    wg.ellipsoid(0, 13, -6, 11.0, 8.8, 9.5, (x, y, z) => (y < 9 ? bellySoft(x, y, z) : quillDark(x, y, z)));
    for (let lat = -10; lat <= 10; lat += 4) {
      for (let lon = -13; lon <= -1; lon += 4) {
        if (lat * lat + (lon + 6) * (lon + 6) <= 105) {
          const baseH = 19 + Math.round(Math.max(0, 4 - Math.abs(lat) * 0.35));
          wg.line(
            [
              [lat, baseH - 4, lon],
              [lat + Math.sign(lat) * 2, baseH + 6, lon - 3],
            ],
            (x, y, z) => (y >= baseH + 3 ? quillBand(x, y, z) : quillDark(x, y, z)),
            1
          );
        }
      }
    }
  });

  // High-domed front spine carapace (`torso`, y = 13, z = 4, quills rising to y = 31!)
  wBone('torso', 'pelvis', [0, 12, 0], [-17, 17, 4, 33, -5, 13], (wg) => {
    wg.ellipsoid(0, 14, 4, 11.8, 9.5, 8.5, (x, y, z) => (y < 9 ? bellySoft(x, y, z) : quillMid(x, y, z)));
    for (let lat = -10; lat <= 10; lat += 4) {
      for (let lon = -1; lon <= 9; lon += 4) {
        if (lat * lat + (lon - 4) * (lon - 4) <= 112) {
          const baseH = 21 + Math.round(Math.max(0, 4 - Math.abs(lat) * 0.35));
          wg.line(
            [
              [lat, baseH - 4, lon],
              [lat + Math.sign(lat) * 2, baseH + 6, lon - 3],
            ],
            (x, y, z) => (y >= baseH + 3 ? quillBand(x, y, z) : quillDark(x, y, z)),
            1
          );
        }
      }
    }
  });

  // Fur-fringed brow skirt & neck transition (`neck_0`)
  wBone('neck_0', 'torso', [0, 12, 10], [-10, 10, 6, 21, 6, 16], (wg) => {
    wg.ellipsoid(0, 13, 11, 7.5, 5.8, 4.2, (x, y, z) => (y > 16 ? quillBand(x, y, z) : faceBuff(x, y, z)));
  });

  // Tapered conical insectivore snout & glossy black nose truffle (`head`)
  wBone('head', 'neck_0', [0, 12, 13], [-9, 9, 6, 21, 9, 26], (wg) => {
    wg.sweep(
      [
        [0, 13, 13, 6.2, 5.2, 4.5],
        [0, 11.5, 19, 3.6, 3.2, 3.8],
        [0, 11.2, 23, 1.8, 1.6, 2.0],
      ],
      (x, y, z) => (y > 14 && Math.abs(x) >= 2 && z < 18 ? quillMid(x, y, z) : faceBuff(x, y, z))
    );
    wg.ellipsoid(0, 11.8, 24, 1.6, 1.5, 1.6, 0x171516);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.5, 14.5, 16.5, 1.3, 1.5, 1.5, 0x141214);
      wg.set(s * 5, 15, 17, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 9, 15], [-6, 6, 6, 13, 12, 23], (wg) => {
    wg.sweep(
      [
        [0, 9.5, 15, 3.2, 1.8, 2.6],
        [0, 9.8, 20, 1.8, 1.3, 2.2],
      ],
      bellySoft
    );
  });

  // Rounded low hedgehog ear pinnae (`ear_L/R`) & short clawed walking legs (`y = 0..8`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 16, 13], [-11, 11, 13, 22, 9, 17], (wg) => {
      wg.ellipsoid(s * 6.8, 17.5, 13, 1.8, 2.6, 2.2, faceBuff);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 6 : -7;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 8, lz], [-13, 13, 3, 12, lz - 5, lz + 5], (wg) => {
        wg.sweep(
          [
            [s * 7, 8, lz, 2.6, 2.8, 2.6],
            [s * 7.5, 4, lz + (front ? 1 : -1), 2.1, 2.0, 2.1],
          ],
          bellySoft
        );
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 7, 4, lz], [-13, 13, 0, 8, lz - 4, lz + 7], (wg) => {
        wg.sweep(
          [
            [s * 7.5, 4, lz, 1.9, 1.8, 1.9],
            [s * 7.5, 1.4, lz + 3, 2.1, 1.4, 2.6],
          ],
          pawBrown
        );
      });
    }
  }

  // Stubby low hedgehog tail tucked beneath rear quill skirt (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 8, -14], [-5, 5, 5, 12, -19, -11], (wg) => {
    wg.ellipsoid(0, 8, -15, 2.4, 2.0, 2.2, pawBrown);
  });
  wBone('tail_1', 'tail_0', [0, 7, -16], [-4, 4, 4, 11, -21, -13], (wg) => {
    wg.ellipsoid(0, 7, -17, 1.9, 1.7, 1.9, pawBrown);
  });
  wBone('tail_2', 'tail_1', [0, 6, -18], [-4, 4, 3, 10, -22, -15], (wg) => {
    wg.ellipsoid(0, 6.5, -19, 1.5, 1.4, 1.6, faceBuff);
  });

  return complete();
}

/* ============================================================================
 * 8. `c2_fauna_speckled_farm_hen` (农庄芦花母鸡 — `avian`, `0.011m`, 20 nodes, 4-fold wings)
 * Plump barred-Plymouth-Rock black-and-white speckled hen, bright crimson
 * serrated single comb & hanging red wattles, golden pointed beak, 4-fold barred
 * galliform wings, high arched fan tail, and yellow scaled legs.
 * ========================================================================== */

function buildSpeckledFarmHen(id, ctx = {}) {
  const charcoalFeather = paint('feather', 0x2c3038);
  const creamBar = paint('feather', 0xebe7df);
  const hackleSilver = paint('feather', 0xd8d5ce);
  const combCrimson = paint('glaze', 0xd6242a);
  const beakGold = paint('glaze', 0xe6af32);
  const shankYellow = paint('scale', 0xdba232);

  const barredPlumage = (x, y, z) =>
    (Math.floor(y * 0.7 + z * 0.6 + Math.abs(x) * 0.3) % 2 === 0 ? charcoalFeather : creamBar)(x, y, z);

  const { wBone, complete } = createWorldRig(id, 0.011, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? HEN_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? HEN_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      if ((clip === 'walk' || clip === 'run') && n.name === 'head') {
        n.position.z += 0.011 * 1.8 * Math.sin(t * 10);
      }
    },
  });

  // Rounded fluffy hen fluff & saddle (`pelvis`, y = 18, z = -5)
  wBone('pelvis', 'root', [0, 18, -5], [-12, 12, 10, 27, -15, 4], (wg) => {
    wg.ellipsoid(0, 18, -5, 8.8, 7.6, 8.2, barredPlumage);
    wg.ellipsoid(0, 19, 1, 5.5, 5.0, 3.0, barredPlumage);
  });

  // Plump rounded brood-hen breast & body (`torso`, y = 19, z = 4)
  wBone('torso', 'pelvis', [0, 18, 0], [-13, 13, 10, 29, -5, 14], (wg) => {
    wg.ellipsoid(0, 19, 4, 9.5, 8.2, 9.0, barredPlumage);
  });

  // Full silver-barred hackle cape (`neck_0`)
  wBone('neck_0', 'torso', [0, 25, 9], [-8, 8, 21, 36, 4, 16], (wg) => {
    wg.sweep(
      [
        [0, 24, 8, 5.8, 5.2, 5.4],
        [0, 32, 11, 4.2, 4.2, 4.2],
      ],
      (x, y, z) => ((y + z) % 3 === 0 ? charcoalFeather(x, y, z) : hackleSilver(x, y, z))
    );
  });

  // Hen head crowned with serrated crimson comb & golden beak (`head`, reaching y = 45!)
  wBone('head', 'neck_0', [0, 33, 11], [-8, 8, 29, 46, 6, 22], (wg) => {
    wg.ellipsoid(0, 35, 12, 4.2, 4.2, 4.8, hackleSilver);
    for (let i = 0; i < 4; i += 1) {
      const cz = 9 + i * 2;
      wg.sweep(
        [
          [0, 38, cz, 1.1, 1.5, 1.4],
          [0, 43 - Math.abs(i - 1) * 0.8, cz - 0.5, 0.9, 1.4, 1.1],
        ],
        combCrimson
      );
    }
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.6, 36, 13.5, 1.2, 1.4, 1.4, 0x24140e);
      wg.set(s * 4, 37, 14, 0xffffff);
      wg.ellipsoid(s * 3.5, 33.5, 12, 1.2, 1.4, 1.4, combCrimson);
    }
    wg.sweep(
      [
        [0, 35, 16, 2.0, 1.8, 1.8],
        [0, 34.2, 20, 1.0, 1.0, 1.4],
      ],
      beakGold
    );
  });

  // Lower beak & twin pendulous crimson wattles (`jaw`)
  wBone('jaw', 'head', [0, 33, 15], [-6, 6, 27, 36, 12, 21], (wg) => {
    wg.sweep(
      [
        [0, 33.4, 15, 1.8, 1.2, 1.6],
        [0, 33.5, 19, 1.0, 0.9, 1.2],
      ],
      beakGold
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 1.6, 30.5, 15.5, 1.2, 2.6, 1.6, combCrimson);
    }
  });

  // Rounded 4-fold barred galliform wings (`shoulder -> inner -> wrist -> tip`) & yellow legs
  const henWingCfg = {
    cuts: [7, 12, 18, 24, 29],
    ridge: (u) => 21 + Math.round(2.0 * Math.sin(((u - 7) / 22) * Math.PI)),
    lead: (u) => 6 - Math.round(((u - 7) / 22) * 5),
    chordAt: (u) => Math.max(5, Math.round(11.5 - ((u - 7) / 22) * 5.8)),
    camber: 3,
    minY: 13,
    maxY: 27,
    minZ: -11,
    maxZ: 10,
    sparMat: charcoalFeather,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (dz === chord && foldIdx <= 2) return creamBar(wx, wy, wz);
      if (foldIdx === 3 && dz >= chord - 1) return charcoalFeather(wx, wy, wz);
      return barredPlumage(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldAvianWing(wBone, s, side, henWingCfg);

    wBone(`leg_${side}_upper`, 'pelvis', [s * 4, 13, -1], [-10, 10, 5, 17, -6, 5], (wg) => {
      wg.sweep(
        [
          [s * 4.2, 13, -1, 2.8, 3.4, 3.0],
          [s * 4.5, 7, 0, 1.8, 2.0, 2.0],
        ],
        barredPlumage
      );
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 4, 7, 0], [-10, 10, 0, 10, -6, 8], (wg) => {
      wg.sweep(
        [
          [s * 4.5, 7, 0, 1.5, 1.5, 1.5],
          [s * 4.5, 1.5, 1, 1.4, 1.4, 1.5],
        ],
        shankYellow
      );
      for (const tx of [-2, 0, 2]) {
        wg.line(
          [
            [s * 4.5, 1.4, 1],
            [s * 4.5 + tx, 1, 6],
          ],
          shankYellow,
          1
        );
      }
      wg.line(
        [
          [s * 4.5, 1.4, 1],
          [s * 4.5, 1, -4],
        ],
        shankYellow,
        1
      );
    });
  }

  // High-pitched arched fan tail (`tail_0 -> tail_1`, rising to y = 36!)
  wBone('tail_0', 'pelvis', [0, 21, -12], [-8, 8, 17, 32, -20, -9], (wg) => {
    wg.sweep(
      [
        [0, 21, -12, 4.5, 4.2, 3.2],
        [0, 28, -17, 3.6, 5.2, 3.2],
      ],
      barredPlumage
    );
  });
  wBone('tail_1', 'tail_0', [0, 28, -17], [-7, 7, 24, 38, -26, -14], (wg) => {
    wg.sweep(
      [
        [0, 28, -17, 3.0, 4.8, 2.8],
        [0, 34, -22, 2.2, 4.6, 2.8],
      ],
      barredPlumage
    );
  });

  return complete();
}

/* ============================================================================
 * 9. `c2_fauna_highland_wool_sheep` (高地绵羊 — `quadruped`, `0.015m`, 19 nodes)
 * Black-faced Highland sheep: jet-black face, drooping black ears & black cloven
 * shanks contrasted against cloud-tufted creamy-ivory wool fleece & woolly tail.
 * ========================================================================== */

function buildHighlandWoolSheep(id, ctx = {}) {
  const fleeceCream = paint('fur', 0xf0eadb);
  const fleeceWarm = paint('fur', 0xdad0ba);
  const blackFace = paint('fur', 0x242226);
  const hoofHorn = paint('scale', 0x161518);

  const woolCloud = (x, y, z) => ((Math.floor(x / 4) + Math.floor(y / 4) + Math.floor(z / 4)) % 2 ? fleeceCream : fleeceWarm)(x, y, z);

  const { wBone, complete } = createWorldRig(id, 0.015, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? SHEEP_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SHEEP_AVAILABLE_ACTIONS,
  });

  // Billowing woolly hindquarters (`pelvis`, y = 30, z = -12)
  wBone('pelvis', 'root', [0, 30, -12], [-18, 18, 17, 45, -26, 2], (wg) => {
    wg.ellipsoid(0, 30, -12, 13.5, 12.0, 12.0, woolCloud);
    for (const s of [-1, 1]) {
      for (const pz of [-17, -8]) {
        wg.ellipsoid(s * 11, 31, pz, 5.0, 5.5, 5.2, fleeceCream);
      }
    }
    wg.ellipsoid(0, 30, 0, 9.0, 8.0, 3.5, woolCloud);
  });

  // Thick barrel fleece torso (`torso`, y = 31, z = 6)
  wBone('torso', 'pelvis', [0, 30, -1], [-19, 19, 17, 46, -5, 21], (wg) => {
    wg.ellipsoid(0, 31, 7, 14.5, 12.5, 12.8, woolCloud);
    for (const s of [-1, 1]) {
      for (const pz of [1, 9, 15]) {
        wg.ellipsoid(s * 12, 31 + (pz % 2), pz, 5.2, 5.8, 5.0, fleeceCream);
      }
    }
    wg.ellipsoid(0, 41, 6, 9.5, 4.0, 10.0, fleeceCream);
  });

  // Thick wool-ruffed neck (`neck_0`)
  wBone('neck_0', 'torso', [0, 35, 17], [-12, 12, 26, 48, 12, 26], (wg) => {
    wg.sweep(
      [
        [0, 34, 16, 9.5, 9.0, 6.5],
        [0, 41, 22, 7.5, 7.5, 6.0],
      ],
      woolCloud
    );
  });

  // Jet-black Highland sheep face crowned with a fluffy white wool topknot (`head`)
  wBone('head', 'neck_0', [0, 42, 23], [-11, 11, 35, 54, 18, 37], (wg) => {
    wg.ellipsoid(0, 48, 24, 6.2, 4.5, 5.5, fleeceCream);
    wg.sweep(
      [
        [0, 43, 24, 5.6, 5.4, 5.2],
        [0, 40, 32, 3.8, 3.6, 4.2],
      ],
      blackFace
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.0, 44, 27, 1.5, 1.5, 1.8, 0xd9a838);
      wg.set(s * 6, 44, 27, 0x141212);
    }
  });

  wBone('jaw', 'head', [0, 38, 26], [-6, 6, 34, 42, 23, 35], (wg) => {
    wg.sweep(
      [
        [0, 38, 26, 3.2, 2.0, 3.0],
        [0, 37.5, 31, 2.5, 1.6, 2.8],
      ],
      blackFace
    );
  });

  // Horizontal drooping black sheep ears (`ear_L/R`) & wool-topped black legs (`y = 0..24`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 45, 23], [-15, 15, 40, 48, 19, 27], (wg) => {
      wg.sweep(
        [
          [s * 6, 45, 23, 1.8, 1.8, 2.0],
          [s * 12, 42.5, 22, 1.5, 1.6, 2.2],
        ],
        blackFace
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 12 : -13;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 8, 22, lz], [-15, 15, 10, 26, lz - 6, lz + 6], (wg) => {
        wg.sweep(
          [
            [s * 8, 22, lz, 4.6, 5.2, 4.6],
            [s * 8, 13, lz, 2.8, 2.8, 2.8],
          ],
          (x, y, z) => (y > 16 ? woolCloud(x, y, z) : blackFace(x, y, z))
        );
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 8, 13, lz], [-14, 14, 0, 16, lz - 5, lz + 7], (wg) => {
        wg.sweep(
          [
            [s * 8, 13, lz, 2.4, 2.4, 2.4],
            [s * 8, 2.5, lz + 1, 2.1, 2.0, 2.2],
          ],
          blackFace
        );
        wg.box(s * 8 - 2, 0, lz - 1, s * 8 + 2, 3, lz + 4, hoofHorn);
      });
    }
  }

  // Woolly hanging sheep tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 29, -23], [-6, 6, 22, 33, -29, -20], (wg) => {
    wg.sweep([[0, 29, -23, 3.6, 3.6, 3.2], [0, 25, -26, 3.4, 3.4, 3.0]], fleeceCream);
  });
  wBone('tail_1', 'tail_0', [0, 25, -26], [-6, 6, 17, 28, -30, -22], (wg) => {
    wg.sweep([[0, 25, -26, 3.2, 3.0, 2.8], [0, 20, -27, 2.8, 2.8, 2.6]], fleeceWarm);
  });
  wBone('tail_2', 'tail_1', [0, 20, -27], [-5, 5, 13, 23, -31, -23], (wg) => {
    wg.ellipsoid(0, 17, -27, 2.5, 3.0, 2.5, fleeceCream);
  });

  return complete();
}

/* ============================================================================
 * 10. `c2_fauna_forest_sika_deer` (林间梅花鹿 — `quadruped`, `0.015m`, 20 nodes)
 * Distinct woodland summer-coat Sika stag (`0.015m`, ~0.62m x 1.44m x 1.38m):
 * warm chestnut-tawny coat with dark dorsal line, rows of snow-white summer spots,
 * white throat & rump patch, slender cloven legs, and 4-point branched bone antlers!
 * ========================================================================== */

function buildForestSikaDeer(id, ctx = {}) {
  const sikaTawny = paint('fur', 0xb8622d);
  const dorsalSpine = paint('fur', 0x5c2c16);
  const spotSnow = paint('fur', 0xfaf3e6);
  const antlerBone = paint('endgrain', 0xcab08a);
  const antlerTip = paint('plaster', 0xf2e8d4);
  const darkHoof = paint('scale', 0x26201e);

  const sikaCoat = (x, y, z) => {
    if (y < 36) return spotSnow(x, y, z);
    if (Math.abs(x) <= 1.5 && y >= 50) return dorsalSpine(x, y, z);
    return sikaTawny(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.015, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? SIKA_DEER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SIKA_DEER_AVAILABLE_ACTIONS,
  });

  // Graceful rump with snow-white sika mirror patch (`pelvis`, y = 44, z = -15)
  wBone('pelvis', 'root', [0, 44, -15], [-14, 14, 32, 57, -28, 1], (wg) => {
    wg.ellipsoid(0, 44, -15, 9.5, 10.2, 11.5, (x, y, z) => (z <= -22 && Math.abs(x) <= 5 ? spotSnow(x, y, z) : sikaCoat(x, y, z)));
    for (const s of [-1, 1]) {
      for (const [dy, dz] of [[2, -4], [4, 2], [-1, 5]]) {
        const surfX = Math.sqrt(Math.max(0.15, 1 - (dz / 11.5) ** 2 - (dy / 10.2) ** 2)) * 9.5;
        wg.ellipsoid(s * (surfX - 0.7), 44 + dy, -15 + dz, 1.5, 1.5, 1.7, spotSnow);
      }
    }
    wg.ellipsoid(0, 44, -3, 7.5, 8.0, 3.5, sikaCoat);
  });

  // Slender spotted ribcage & deep chest (`torso`, y = 45, z = 8)
  wBone('torso', 'pelvis', [0, 44, -3], [-15, 15, 31, 58, -7, 23], (wg) => {
    wg.ellipsoid(0, 45, 8, 10.2, 11.2, 13.8, sikaCoat);
    for (const s of [-1, 1]) {
      for (let dz = -8; dz <= 8; dz += 5) {
        for (const dy of [0, 5]) {
          const zz = dz + (dy ? 1 : 0);
          const surfX = Math.sqrt(Math.max(0.15, 1 - (zz / 13.8) ** 2 - (dy / 11.2) ** 2)) * 10.2;
          wg.ellipsoid(s * (surfX - 0.7), 45 + dy, 8 + zz, 1.5, 1.5, 1.7, spotSnow);
        }
      }
    }
  });

  // Slender upright two-segment stag neck with white throat stripe (`neck_0 -> neck_1`)
  wBone('neck_0', 'torso', [0, 50, 17], [-9, 9, 44, 66, 12, 27], (wg) => {
    wg.sweep(
      [
        [0, 49, 17, 6.2, 6.5, 5.8],
        [0, 60, 22, 4.8, 5.0, 4.8],
      ],
      (x, y, z) => (z > 21 && Math.abs(x) < 2.6 ? spotSnow(x, y, z) : sikaTawny(x, y, z))
    );
  });
  wBone('neck_1', 'neck_0', [0, 60, 22], [-8, 8, 56, 74, 17, 30], (wg) => {
    wg.sweep(
      [
        [0, 60, 22, 4.6, 4.8, 4.6],
        [0, 69, 25, 4.0, 4.2, 4.2],
      ],
      (x, y, z) => (z > 25 && Math.abs(x) < 2.2 ? spotSnow(x, y, z) : sikaTawny(x, y, z))
    );
  });

  // Stag head with large liquid dark eyes & branched 4-point bone antlers (`head`, reaching y = 95!)
  wBone('head', 'neck_1', [0, 69, 25], [-21, 21, 63, 97, 8, 42], (wg) => {
    wg.ellipsoid(0, 71, 28, 5.6, 5.5, 6.8, sikaTawny);
    wg.sweep(
      [
        [0, 69.5, 32, 4.0, 3.6, 4.0],
        [0, 68.5, 38, 2.4, 2.2, 2.5],
      ],
      sikaTawny
    );
    wg.ellipsoid(0, 69, 40, 1.8, 1.5, 1.6, darkHoof);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.8, 72, 30, 1.6, 2.0, 2.2, 0x1b1514);
      wg.set(s * 5, 73, 31, 0xffffff);
      wg.line(
        [
          [s * 3, 75, 26],
          [s * 9, 82, 21],
          [s * 14, 89, 15],
          [s * 12, 95, 13],
        ],
        antlerBone,
        2
      );
      wg.line([[s * 6, 79, 23], [s * 9, 84, 29]], antlerTip, 1);
      wg.line([[s * 11, 85, 18], [s * 16, 92, 22]], antlerTip, 1);
    }
  });

  wBone('jaw', 'head', [0, 66, 29], [-6, 6, 63, 70, 26, 40], (wg) => {
    wg.sweep([[0, 66.5, 30, 2.6, 1.8, 3.0], [0, 66.5, 37, 1.8, 1.4, 2.5]], spotSnow);
  });

  // Leaf-shaped deer ears & long slender cloven legs (`y = 0..38`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 73, 25], [-16, 16, 70, 83, 18, 28], (wg) => {
      wg.sweep([[s * 5, 73, 25, 1.8, 2.0, 1.8], [s * 12, 80, 21, 1.8, 2.6, 1.4]], sikaTawny);
      wg.line([[s * 6, 74, 26], [s * 11, 79, 22]], spotSnow, 1);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 15 : -16;
      const bend = front ? -3 : 4;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 38, lz], [-13, 13, 18, 43, lz - 7, lz + 7], (wg) => {
        wg.sweep(
          [
            [s * 7, 38, lz, 3.6, 5.2, 4.0],
            [s * 7, 21, lz + bend, 2.2, 2.4, 2.4],
          ],
          sikaTawny
        );
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 7, 21, lz + bend], [-13, 13, 0, 24, lz - 6, lz + 8], (wg) => {
        wg.sweep(
          [
            [s * 7, 21, lz + bend, 2.0, 2.0, 2.0],
            [s * 7, 3, lz, 1.7, 1.8, 1.9],
          ],
          sikaTawny
        );
        wg.box(s * 7 - 2, 0, lz - 2, s * 7 + 2, 3, lz + 3, darkHoof);
      });
    }
  }

  // White-fringed sika tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 46, -25], [-5, 5, 41, 50, -31, -22], (wg) => {
    wg.sweep([[0, 46, -25, 2.6, 2.6, 2.4], [0, 44, -28, 2.4, 2.4, 2.2]], spotSnow);
  });
  wBone('tail_1', 'tail_0', [0, 44, -28], [-5, 5, 38, 47, -34, -25], (wg) => {
    wg.sweep([[0, 44, -28, 2.2, 2.2, 2.0], [0, 41, -31, 2.0, 2.0, 2.0]], dorsalSpine);
  });
  wBone('tail_2', 'tail_1', [0, 41, -31], [-4, 4, 34, 44, -36, -28], (wg) => {
    wg.ellipsoid(0, 38, -32, 1.8, 2.5, 1.8, spotSnow);
  });

  return complete();
}

/* ============================================================================
 * 11. `c2_fauna_bramble_wild_boar` (灌木野猪 — `quadruped`, `0.016m`, 19 nodes)
 * Heavy front-sloping wedge boar: coarse dark-slate & umber bristle coat, tall
 * jagged black razorback dorsal mane, long rooting nasal disc, and upturned ivory tusks!
 * ========================================================================== */

function buildBrambleWildBoar(id, ctx = {}) {
  const bristleUmber = paint('fur', 0x4f3d32);
  const bristleGrizzle = paint('fur', 0x6b584a);
  const razorBlack = paint('thatch', 0x211d1c);
  const snoutFlesh = paint('plaster', 0x9c7268);
  const tuskIvory = paint('endgrain', 0xf5eedb);

  const boarHide = (x, y, z) => ((x + y + z) % 5 === 0 ? bristleGrizzle : bristleUmber)(x, y, z);

  const { wBone, complete } = createWorldRig(id, 0.016, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? BOAR_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? BOAR_AVAILABLE_ACTIONS,
  });

  // Compact sloping hindquarters (`pelvis`, y = 22, z = -14)
  wBone('pelvis', 'root', [0, 22, -14], [-14, 14, 12, 34, -26, 0], (wg) => {
    wg.ellipsoid(0, 22, -14, 9.8, 9.2, 10.5, boarHide);
    wg.ellipsoid(0, 24, -2, 8.5, 8.2, 3.5, boarHide);
  });

  // Massive high-shouldered boar chest & jagged razorback dorsal mane (`torso`, y = 25, z = 6)
  wBone('torso', 'pelvis', [0, 24, -2], [-17, 17, 12, 46, -6, 20], (wg) => {
    wg.sweep(
      [
        [0, 23, -2, 10.5, 9.8, 6.5],
        [0, 26, 9, 12.6, 12.2, 10.5],
      ],
      boarHide
    );
    for (let z = -3; z <= 16; z += 3) {
      const crestTop = 39 + Math.round(Math.max(0, 5 - Math.abs(z - 8) * 0.45));
      wg.sweep([[0, 35, z, 2.2, 2.2, 2.0], [0, crestTop, z - 1, 1.1, 2.0, 1.5]], razorBlack);
    }
  });

  // Thick muscular boar neck merging shoulders into wedge skull (`neck_0`)
  wBone('neck_0', 'torso', [0, 26, 16], [-13, 13, 16, 43, 11, 25], (wg) => {
    wg.sweep([[0, 26, 16, 10.5, 10.2, 5.5], [0, 25, 22, 8.5, 8.5, 5.0]], boarHide);
    wg.sweep([[0, 35, 17, 2.0, 2.5, 3.5], [0, 40, 20, 1.2, 2.2, 2.5]], razorBlack);
  });

  // Wedge rooting boar skull, flat nasal disc & fierce brow (`head`)
  wBone('head', 'neck_0', [0, 25, 22], [-13, 13, 15, 38, 17, 42], (wg) => {
    wg.sweep(
      [
        [0, 26, 23, 7.8, 7.5, 5.5],
        [0, 23, 31, 4.8, 4.6, 5.2],
        [0, 21.5, 38, 3.6, 3.2, 3.0],
      ],
      boarHide
    );
    wg.ellipsoid(0, 21.5, 39.5, 3.5, 3.0, 1.6, snoutFlesh);
    for (const s of [-1, 1]) {
      wg.set(s * 1.4, 22, 41, 0x291a18);
      wg.ellipsoid(s * 5.6, 28, 27, 1.4, 1.4, 1.6, 0xd47a28);
      wg.set(s * 6, 28, 28, 0x141010);
    }
  });

  // Lower jaw armed with sweeping curved ivory-white tusks (`jaw`)
  wBone('jaw', 'head', [0, 19, 25], [-13, 13, 15, 30, 22, 39], (wg) => {
    wg.sweep([[0, 19.5, 25, 4.2, 2.4, 4.0], [0, 19, 35, 2.6, 1.8, 3.5]], bristleUmber);
    for (const s of [-1, 1]) {
      wg.line(
        [
          [s * 3, 20, 33],
          [s * 7, 22, 35],
          [s * 8, 27, 34],
        ],
        tuskIvory,
        1.5
      );
    }
  });

  // Bristly cocked boar ears & stocky cloven legs (`y = 0..18`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 31, 23], [-14, 14, 28, 41, 18, 28], (wg) => {
      wg.sweep([[s * 6, 31, 23, 2.0, 2.2, 2.0], [s * 10, 38, 25, 1.6, 2.4, 1.8]], bristleGrizzle);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 11 : -15;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 17, lz], [-14, 14, 7, 22, lz - 6, lz + 6], (wg) => {
        wg.sweep([[s * 7, 17, lz, 3.8, 4.5, 3.8], [s * 7, 9, lz, 2.6, 2.6, 2.6]], boarHide);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 7, 9, lz], [-13, 13, 0, 12, lz - 5, lz + 6], (wg) => {
        wg.sweep([[s * 7, 9, lz, 2.3, 2.2, 2.3], [s * 7, 2.2, lz + 1, 2.1, 2.0, 2.2]], razorBlack);
        wg.box(s * 7 - 2, 0, lz - 1, s * 7 + 2, 3, lz + 3, razorBlack);
      });
    }
  }

  // Bristle-tufted switch tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 24, -23], [-5, 5, 19, 27, -29, -20], (wg) => {
    wg.sweep([[0, 24, -23, 2.0, 2.0, 2.0], [0, 21, -27, 1.7, 1.7, 1.8]], bristleUmber);
  });
  wBone('tail_1', 'tail_0', [0, 21, -27], [-4, 4, 15, 24, -32, -24], (wg) => {
    wg.sweep([[0, 21, -27, 1.6, 1.6, 1.6], [0, 17, -29, 1.5, 1.5, 1.6]], bristleUmber);
  });
  wBone('tail_2', 'tail_1', [0, 17, -29], [-5, 5, 11, 20, -34, -26], (wg) => {
    wg.ellipsoid(0, 14, -30, 2.2, 3.0, 2.2, razorBlack);
  });

  return complete();
}

/* ============================================================================
 * 12. `c2_fauna_northern_grey_wolf` (北境灰狼 — `quadruped`, `0.016m`, 19 nodes)
 * Lithe Northern timber wolf: charcoal-silver saddle mantle, frosty white chest
 * ruff, belly & cheek mask, thick winter neck ruff, piercing amber wolf eyes,
 * erect pointed ears, sinewy digitigrade legs, and low bushy wolf tail.
 * ========================================================================== */

function buildNorthernGreyWolf(id, ctx = {}) {
  const silverGrey = paint('fur', 0x7d848f);
  const saddleCharcoal = paint('fur', 0x353942);
  const frostWhite = paint('fur', 0xe8ebf0);
  const tawnyFlank = paint('fur', 0x9c8e7b);
  const amberEye = paint('glaze', 0xf0ae29);

  const wolfCoat = (x, y, z) => {
    if (y <= 25 || (Math.abs(x) <= 4.5 && z >= 12 && y <= 34)) return frostWhite(x, y, z);
    if (y >= 35 && Math.abs(x) <= 6) return saddleCharcoal(x, y, z);
    if (y <= 30) return tawnyFlank(x, y, z);
    return silverGrey(x, y, z);
  };

  const oralThroat = paint('plaster', 0x3b181c);
  const oralPalate = paint('plaster', 0x7c343a);
  const oralTongue = paint('plaster', 0xc9626a);
  const fangIvory = paint('endgrain', 0xfaf6ea);

  const { wBone, complete } = createWorldRig(id, 0.016, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? WOLF_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? WOLF_AVAILABLE_ACTIONS,
  });

  // Lean muscular lupine haunches (`pelvis`, y = 30, z = -15)
  wBone('pelvis', 'root', [0, 30, -15], [-13, 13, 20, 41, -27, 0], (wg) => {
    wg.ellipsoid(0, 31, -15, 8.2, 8.6, 10.5, wolfCoat);
    wg.ellipsoid(0, 31, -3, 7.2, 7.5, 3.5, wolfCoat);
  });

  // Deep winter-furred wolf chest & narrow waist (`torso`, y = 32, z = 7)
  wBone('torso', 'pelvis', [0, 31, -3], [-15, 15, 19, 44, -7, 22], (wg) => {
    wg.sweep(
      [
        [0, 31, -2, 8.0, 8.2, 6.5],
        [0, 32, 10, 9.8, 10.6, 10.8],
      ],
      wolfCoat
    );
    wg.ellipsoid(0, 30, 15, 10.4, 9.5, 6.2, (x, y, z) => (y < 30 ? frostWhite(x, y, z) : silverGrey(x, y, z)));
  });

  // Thick fur-ruffed wolf neck (`neck_0`)
  wBone('neck_0', 'torso', [0, 36, 17], [-12, 12, 27, 47, 12, 27], (wg) => {
    wg.sweep([[0, 35, 17, 8.2, 8.5, 5.5], [0, 40, 23, 6.8, 7.0, 5.2]], wolfCoat);
  });

  // Sculpted lupine skull with white cheek ruffs, amber eyes & dark muzzle (`head`)
  wBone('head', 'neck_0', [0, 41, 23], [-12, 12, 34, 51, 18, 41], (wg) => {
    wg.ellipsoid(0, 42, 26, 6.8, 6.0, 6.5, (x, y, z) =>
      y < 41 && Math.abs(x) >= 4 ? frostWhite(x, y, z) : y > 44 ? saddleCharcoal(x, y, z) : silverGrey(x, y, z)
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.8, 40, 25, 2.2, 3.2, 3.5, frostWhite);
      wg.ellipsoid(s * 4.4, 44, 29.5, 1.5, 1.4, 1.8, amberEye);
      wg.set(s * 5, 44, 31, 0x121214);
    }
    wg.sweep([[0, 40.5, 30, 3.8, 3.4, 4.2], [0, 40, 37, 2.5, 2.4, 3.0]], silverGrey);
    wg.ellipsoid(0, 40.8, 39, 1.8, 1.6, 1.6, 0x18191c);
    // Sealed pharyngeal throat back-wall, upper palate & carnivore upper fangs
    wg.box(-3, 37, 26, 3, 41, 29, oralThroat);
    wg.box(-2, 39, 29, 2, 40, 36, oralPalate);
    wg.box(-1, 39, 37, 1, 39, 37, fangIvory);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 38, 35, s * 2, 39, 36, fangIvory);
      wg.set(s * 2, 39, 32, fangIvory);
    }
  });

  // Carnivore lower jaw with sealed throat floor, fleshy tongue & canines (`jaw`)
  wBone('jaw', 'head', [0, 37, 28], [-7, 7, 34, 41, 25, 39], (wg) => {
    wg.sweep([[0, 37.5, 28, 3.2, 2.0, 3.5], [0, 37.5, 36, 2.1, 1.6, 3.0]], frostWhite);
    wg.box(-2, 37, 27, 2, 38, 30, oralThroat);
    wg.sweep([[0, 38.2, 29, 1.8, 0.9, 2.2], [0, 38.3, 35, 1.4, 0.8, 1.8]], oralTongue);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 38, 35, s * 2, 40, 36, fangIvory);
      wg.set(s * 2, 39, 32, fangIvory);
    }
  });

  // Erect triangular wolf ears (`ear_L/R`, reaching y = 55!) & long sinewy legs (`y = 0..27`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 46, 24], [-11, 11, 44, 57, 19, 28], (wg) => {
      wg.sweep(
        [
          [s * 5, 46, 24, 2.2, 2.4, 2.0],
          [s * 6, 54, 23, 1.2, 2.2, 1.2],
        ],
        (x, y, z) => (z > 24 ? frostWhite(x, y, z) : saddleCharcoal(x, y, z))
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 12 : -16;
      const bend = front ? -2 : 4;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 6, 26, lz], [-12, 12, 12, 31, lz - 7, lz + 7], (wg) => {
        wg.sweep([[s * 6, 26, lz, 3.4, 4.8, 3.8], [s * 6, 14, lz + bend, 2.2, 2.4, 2.4]], silverGrey);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 6, 14, lz + bend], [-12, 12, 0, 17, lz - 5, lz + 8], (wg) => {
        wg.sweep([[s * 6, 14, lz + bend, 2.0, 2.0, 2.0], [s * 6, 2.5, lz + 1, 2.0, 1.8, 2.2]], frostWhite);
        wg.ellipsoid(s * 6, 1.6, lz + 2.5, 2.4, 1.6, 3.0, silverGrey);
      });
    }
  }

  // Long low-slung bushy black-tipped wolf brush tail (`tail_0..2`, reaching z = -43)
  wBone('tail_0', 'pelvis', [0, 31, -24], [-6, 6, 23, 35, -33, -21], (wg) => {
    wg.sweep([[0, 31, -24, 3.4, 3.4, 3.2], [0, 27, -30, 4.0, 4.0, 3.8]], silverGrey);
  });
  wBone('tail_1', 'tail_0', [0, 27, -30], [-7, 7, 17, 31, -39, -27], (wg) => {
    wg.sweep([[0, 27, -30, 4.0, 4.0, 3.6], [0, 21, -36, 4.2, 4.2, 3.8]], silverGrey);
  });
  wBone('tail_2', 'tail_1', [0, 21, -36], [-6, 6, 12, 25, -45, -33], (wg) => {
    wg.sweep([[0, 21, -36, 3.8, 3.8, 3.4], [0, 15, -42, 2.4, 2.4, 2.8]], saddleCharcoal);
  });

  return complete();
}

/* ============================================================================
 * 13. `c2_fauna_mountain_brown_bear` (山林褐棕熊 — `quadruped`, `0.020m`, 19 nodes)
 * Massive mountain brown bear (`0.020m`, ~0.84m x 1.22m x 1.90m):
 * deep chocolate-umber to cinnamon-gold guard fur, towering muscular shoulder hump,
 * broad rounded bear head with rounded ears & dark snout, and massive 5-clawed paws!
 * ========================================================================== */

function buildMountainBrownBear(id, ctx = {}) {
  const bearUmber = paint('fur', 0x4f301d);
  const bearCinnamon = paint('fur', 0x7d4e2d);
  const humpGold = paint('fur', 0xa67246);
  const limbDark = paint('fur', 0x2e1c12);
  const clawIvory = paint('endgrain', 0xe8dec8);

  const bearCoat = (x, y, z) => {
    if (y >= 46 && z >= 4 && z <= 22) return humpGold(x, y, z);
    if (y <= 22) return limbDark(x, y, z);
    return (x + z) % 7 < 3 ? bearCinnamon(x, y, z) : bearUmber(x, y, z);
  };

  const oralThroat = paint('plaster', 0x38171a);
  const oralPalate = paint('plaster', 0x7a3338);
  const oralTongue = paint('plaster', 0xc96068);
  const fangIvory = paint('endgrain', 0xf6f1e2);

  const { wBone, complete } = createWorldRig(id, 0.02, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? BEAR_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? BEAR_AVAILABLE_ACTIONS,
  });

  // Heavy rounded bear hindquarters (`pelvis`, y = 32, z = -18)
  wBone('pelvis', 'root', [0, 32, -18], [-19, 19, 17, 49, -35, 1], (wg) => {
    wg.ellipsoid(0, 33, -18, 14.8, 13.8, 15.2, bearCoat);
    wg.ellipsoid(0, 33, -2, 13.0, 12.0, 4.0, bearCoat);
  });

  // Massive barrel ribcage & iconic high grizzled shoulder hump (`torso`, reaching y = 58!)
  wBone('torso', 'pelvis', [0, 33, -3], [-21, 21, 16, 60, -8, 26], (wg) => {
    wg.sweep(
      [
        [0, 33, -2, 14.5, 13.8, 8.5],
        [0, 34, 12, 16.5, 15.6, 12.5],
      ],
      bearCoat
    );
    wg.ellipsoid(0, 48, 13, 12.0, 9.2, 10.5, (x, y, z) => (y > 50 ? humpGold(x, y, z) : bearCinnamon(x, y, z)));
  });

  // Thick powerhouse bear neck (`neck_0`)
  wBone('neck_0', 'torso', [0, 38, 22], [-15, 15, 25, 52, 16, 33], (wg) => {
    wg.sweep([[0, 38, 22, 12.2, 12.0, 6.5], [0, 39, 29, 10.2, 10.0, 6.0]], bearCoat);
  });

  // Broad dish-profile bear skull, dark snout & small deep-set eyes (`head`)
  wBone('head', 'neck_0', [0, 39, 29], [-14, 14, 28, 52, 23, 50], (wg) => {
    wg.ellipsoid(0, 40, 33, 9.8, 9.0, 8.5, bearCinnamon);
    wg.sweep([[0, 37.5, 39, 5.6, 4.8, 4.8], [0, 37, 45, 4.2, 3.8, 3.5]], humpGold);
    wg.ellipsoid(0, 38, 47.5, 2.6, 2.2, 2.0, 0x171414);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.0, 42.5, 37, 1.4, 1.5, 1.6, 0x1a1310);
      wg.set(s * 7, 43, 38, 0xffffff);
    }
    // Sealed pharyngeal throat back-wall, upper palate & heavy bear canines
    wg.box(-4, 33, 33, 4, 38, 36, oralThroat);
    wg.box(-3, 35, 36, 3, 36, 44, oralPalate);
    wg.box(-2, 35, 44, 2, 35, 44, fangIvory);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 34, 42, s * 3, 36, 43, fangIvory);
      wg.set(s * 3, 35, 39, fangIvory);
    }
  });

  // Heavy bear lower jaw with sealed throat floor, fleshy tongue & lower canines (`jaw`)
  wBone('jaw', 'head', [0, 33, 34], [-8, 8, 29, 38, 31, 47], (wg) => {
    wg.sweep([[0, 33.5, 35, 4.8, 2.6, 4.2], [0, 33.5, 43, 3.4, 2.2, 3.5]], limbDark);
    wg.box(-3, 33, 33, 3, 35, 36, oralThroat);
    wg.sweep([[0, 34.8, 35, 2.5, 1.1, 2.6], [0, 34.8, 42, 1.8, 0.9, 2.2]], oralTongue);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 34, 41, s * 3, 37, 42, fangIvory);
      wg.set(s * 3, 35, 38, fangIvory);
    }
  });

  // Rounded bear ears (`ear_L/R`) & thick pillar legs with 5 long curved digging claws (`y = 0..27`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 46, 32], [-15, 15, 42, 55, 27, 37], (wg) => {
      wg.sweep([[s * 6.5, 45.5, 32, 2.4, 2.4, 2.2], [s * 9.5, 50.5, 31, 3.2, 3.4, 2.4]], bearUmber);
      wg.ellipsoid(s * 9.5, 50.5, 32, 1.8, 2.0, 1.4, humpGold);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 14 : -19;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 11, 25, lz], [-20, 20, 10, 31, lz - 9, lz + 9], (wg) => {
        wg.sweep([[s * 11, 25, lz, 5.8, 7.0, 6.2], [s * 11.5, 13, lz, 4.6, 4.6, 4.8]], bearUmber);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 11, 13, lz], [-20, 20, 0, 17, lz - 8, lz + 13], (wg) => {
        wg.sweep([[s * 11.5, 13, lz, 4.4, 4.2, 4.4], [s * 11.5, 3, lz + 1, 4.6, 3.2, 5.2]], limbDark);
        wg.ellipsoid(s * 11.5, 2, lz + 3, 5.0, 2.2, 5.8, limbDark);
        for (let c = -2; c <= 2; c += 1) {
          wg.line(
            [
              [s * 11.5 + c * 1.8, 2, lz + 7],
              [s * 11.5 + c * 1.9, 1, lz + 11],
            ],
            clawIvory,
            1
          );
        }
      });
    }
  }

  // Short rounded bear tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 34, -32], [-6, 6, 30, 39, -38, -29], (wg) => {
    wg.ellipsoid(0, 34, -34, 3.4, 3.4, 2.8, bearUmber);
  });
  wBone('tail_1', 'tail_0', [0, 33, -35], [-5, 5, 28, 37, -40, -32], (wg) => {
    wg.ellipsoid(0, 32.5, -36, 3.0, 3.0, 2.5, bearUmber);
  });
  wBone('tail_2', 'tail_1', [0, 31, -37], [-5, 5, 26, 35, -42, -34], (wg) => {
    wg.ellipsoid(0, 31, -38, 2.4, 2.5, 2.2, limbDark);
  });

  return complete();
}

/* ============================================================================
 * Measured Tight LOD0 Spans & Contract-Compliant Part-1 Entry Upgrader
 * ========================================================================== */

export const PART1_FAUNA_V3_CONFIGS = Object.freeze({
  c2_fauna_tree_sparrow: {
    build: buildTreeSparrow,
    vs: 0.006,
    span: [51, 31, 44],
    motionProfile: SPARROW_MOTION_PROFILE,
    availableActions: SPARROW_AVAILABLE_ACTIONS,
  },
  c2_fauna_pond_green_frog: {
    build: buildPondGreenFrog,
    vs: 0.006,
    span: [34, 30, 40],
    motionProfile: FROG_MOTION_PROFILE,
    availableActions: FROG_AVAILABLE_ACTIONS,
  },
  c2_fauna_pine_red_squirrel: {
    build: buildPineRedSquirrel,
    vs: 0.0075,
    span: [17, 45, 47],
    motionProfile: SQUIRREL_MOTION_PROFILE,
    availableActions: SQUIRREL_AVAILABLE_ACTIONS,
  },
  c2_fauna_tidal_sand_crab: {
    build: buildTidalSandCrab,
    vs: 0.0065,
    span: [55, 30, 37],
    motionProfile: SAND_CRAB_MOTION_PROFILE,
    availableActions: SAND_CRAB_AVAILABLE_ACTIONS,
  },
  c2_fauna_meadow_grey_hare: {
    build: buildMeadowGreyHare,
    vs: 0.0095,
    span: [19, 53, 44],
    motionProfile: HARE_MOTION_PROFILE,
    availableActions: HARE_AVAILABLE_ACTIONS,
  },
  c2_fauna_reed_mallard_duck: {
    build: buildReedMallardDuck,
    vs: 0.011,
    span: [73, 39, 54],
    motionProfile: DUCK_MOTION_PROFILE,
    availableActions: DUCK_AVAILABLE_ACTIONS,
  },
  c2_fauna_thicket_hedgehog: {
    build: buildThicketHedgehog,
    vs: 0.0065,
    span: [27, 31, 46],
    motionProfile: HEDGEHOG_MOTION_PROFILE,
    availableActions: HEDGEHOG_AVAILABLE_ACTIONS,
  },
  c2_fauna_speckled_farm_hen: {
    build: buildSpeckledFarmHen,
    vs: 0.011,
    span: [61, 45, 46],
    motionProfile: HEN_MOTION_PROFILE,
    availableActions: HEN_AVAILABLE_ACTIONS,
  },
  c2_fauna_highland_wool_sheep: {
    build: buildHighlandWoolSheep,
    vs: 0.015,
    span: [35, 53, 66],
    motionProfile: SHEEP_MOTION_PROFILE,
    availableActions: SHEEP_AVAILABLE_ACTIONS,
  },
  c2_fauna_forest_sika_deer: {
    build: buildForestSikaDeer,
    vs: 0.015,
    span: [35, 98, 75],
    motionProfile: SIKA_DEER_MOTION_PROFILE,
    availableActions: SIKA_DEER_AVAILABLE_ACTIONS,
  },
  c2_fauna_bramble_wild_boar: {
    build: buildBrambleWildBoar,
    vs: 0.016,
    span: [25, 47, 74],
    motionProfile: BOAR_MOTION_PROFILE,
    availableActions: BOAR_AVAILABLE_ACTIONS,
  },
  c2_fauna_northern_grey_wolf: {
    build: buildNorthernGreyWolf,
    vs: 0.016,
    span: [21, 56, 85],
    motionProfile: WOLF_MOTION_PROFILE,
    availableActions: WOLF_AVAILABLE_ACTIONS,
  },
  c2_fauna_mountain_brown_bear: {
    build: buildMountainBrownBear,
    vs: 0.02,
    span: [33, 58, 90],
    motionProfile: BEAR_MOTION_PROFILE,
    availableActions: BEAR_AVAILABLE_ACTIONS,
  },
});

export const PART1_FAUNA_IDS = Object.freeze(Object.keys(PART1_FAUNA_V3_CONFIGS));

export function upgradeC2FaunaPart1Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const spec = PART1_FAUNA_V3_CONFIGS[entry.id];
  if (!spec) return entry;
  const overrides = {};
  if (spec.motionProfile) overrides.motionProfile = spec.motionProfile;
  if (spec.availableActions) overrides.availableActions = spec.availableActions;
  return upgrade(entry, spec.build, spec.vs, spec.span, overrides);
}
