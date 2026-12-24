/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 10 (Carbon-02):
 * Part 2 / 2 articulated V3 wildlife rework for `pack_c10_ambient_wildlife_and_critters`
 * (16 remaining ambient wildlife species -> Full-Pack 32/32 100% V3 Mastercraft;
 * official Golden Exemplar `c10_amb_forest_sika_deer` and Part 1's 15 species in
 * `mastercraftPart1.js` are strictly preserved untouched via early pass-through):
 *
 *  Quadrupeds (18+ standard joints, `graze` special clip):
 *    1. `c10_amb_lotus_pond_frogs` (荷塘青蛙群 — `0.0065m`)
 *    2. `c10_amb_alpine_bighorn_sheep` (高山弯角岩羊 — `0.016m`)
 *    3. `c10_amb_dune_fennec_fox` (沙丘耳廓小狐 — `0.0085m`)
 *    4. `c10_amb_redrock_sun_lizard` (红岩晒阳岩蜥 — `0.0065m`)
 *    5. `c10_amb_brook_little_beaver` (溪涧小河狸 — `0.0105m`)
 *    6. `c10_amb_gobi_longleg_jerboa` (戈壁长腿跳鼠 — `0.0062m`)
 *
 *  Avians & Winged Flyers (15+ joints with inner/outer wings, `fly` special clip):
 *    7. `c10_amb_eave_house_swallows` (屋檐家燕群 — `0.0062m`)
 *    8. `c10_amb_ridge_tree_sparrows` (田埂麻雀群 — `0.006m`)
 *    9. `c10_amb_riverbend_white_goose` (河湾大白鹅 — `0.012m`)
 *   10. `c10_amb_tundra_snowy_owl` (冻原白雪鸮 — `0.011m`)
 *   11. `c10_amb_snowfield_ptarmigan` (雪地白雷鸟 — `0.009m`)
 *   12. `c10_amb_cliff_grey_rockdove` (山崖灰岩鸽 — `0.0085m`)
 *   13. `c10_amb_nightwood_longear_bat` (夜林棕长耳蝠 — `0.006m`)
 *   14. `c10_amb_nightwood_fireflies` (林夜萤火虫群 — `0.0058m`)
 *   15. `c10_amb_blossom_butterflies` (花丛彩蝶群 — `0.0058m`)
 *
 *  Arachnid / Crustacean (25 joints, `scuttle` special clip):
 *   16. `c10_amb_beach_sand_crabs` (海滩沙蟹群 — `0.006m`)
 *
 * Strict hygiene: zero forbidden IP tokens, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

const GOLDEN_SIKA_DEER_ID = 'c10_amb_forest_sika_deer';

/* ============================================================================
 * Unified Global Bind-Pose Lattice Rig & 6-BFS Single-Component Joint Helper
 * ========================================================================== */

function sweepLimb(g, samples, color, mat = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.95));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.max(0.9, a[3] + (b[3] - a[3]) * t),
        Math.max(0.9, a[4] + (b[4] - a[4]) * t),
        Math.max(0.9, a[5] + (b[5] - a[5]) * t),
        color,
        mat
      );
    }
  }
}

function stampVane(g, p0, p1, p2, fillCol, tipCol, rad = 1.1, mat = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.8));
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

function sealBoneComponent(g, ax, ay, az) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const ix = Math.max(0, Math.min(X - 2, Math.round(ax)));
  const iy = Math.max(0, Math.min(Y - 2, Math.round(ay)));
  const iz = Math.max(0, Math.min(Z - 2, Math.round(az)));

  // Pick an existing color near anchor so LOD1 downsample(2) and joint touch always hold
  let fallbackColor = 0;
  for (let r = 0; r <= 4 && !fallbackColor; r += 1) {
    for (let dy = -r; dy <= r && !fallbackColor; dy += 1) {
      for (let dz = -r; dz <= r && !fallbackColor; dz += 1) {
        for (let dx = -r; dx <= r && !fallbackColor; dx += 1) {
          const v = g.get(ix + dx, iy + dy, iz + dz);
          if (v) fallbackColor = v & 0xffffff;
        }
      }
    }
  }
  if (fallbackColor) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          if (!g.get(ix + dx, iy + dy, iz + dz)) {
            g.set(ix + dx, iy + dy, iz + dz, fallbackColor, 1);
          }
        }
      }
    }
  }

  // Retain the largest 6-connected component so `components === 1` holds on every bone
  const compId = new Int32Array(cells.length);
  const q = new Uint32Array(cells.length);
  let bestId = 0;
  let bestSize = 0;
  let curId = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || compId[i]) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    compId[i] = curId;
    q[tail++] = i;
    while (head < tail) {
      const cur = q[head++];
      const x = cur % X;
      const z = Math.floor(cur / X) % Z;
      const y = Math.floor(cur / S);
      if (x > 0 && cells[cur - 1] && !compId[cur - 1]) {
        compId[cur - 1] = curId;
        q[tail++] = cur - 1;
      }
      if (x + 1 < X && cells[cur + 1] && !compId[cur + 1]) {
        compId[cur + 1] = curId;
        q[tail++] = cur + 1;
      }
      if (z > 0 && cells[cur - X] && !compId[cur - X]) {
        compId[cur - X] = curId;
        q[tail++] = cur - X;
      }
      if (z + 1 < Z && cells[cur + X] && !compId[cur + X]) {
        compId[cur + X] = curId;
        q[tail++] = cur + X;
      }
      if (y > 0 && cells[cur - S] && !compId[cur - S]) {
        compId[cur - S] = curId;
        q[tail++] = cur - S;
      }
      if (y + 1 < Y && cells[cur + S] && !compId[cur + S]) {
        compId[cur + S] = curId;
        q[tail++] = cur + S;
      }
    }
    if (tail > bestSize) {
      bestSize = tail;
      bestId = curId;
    }
  }

  if (curId > 1) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && compId[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function createWorldRig(id, vs, archetype, ctx = {}, options = {}) {
  const { bone, complete } = rig(id, vs, archetype, ctx, options);
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, rawPivot, wBox, sculptFn) {
    const pivot = rawPivot.map(Math.round);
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
        vane(p0, p1, p2, fillC, tipC, rad = 1.1, m = 1) {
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
      sealBoneComponent(g, anchor[0], anchor[1], anchor[2]);
    });
  }

  return { wBone, complete };
}

function sculptEye(wg, cx, cy, cz, rx, ry, rz, irisCol, hiCol = 0xffffff) {
  wg.ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z) =>
    y >= cy + 0.45 && z >= cz + 0.45 ? hiCol : irisCol
  );
}

const W04_PART2_MOTION_SPECS = Object.freeze({
  c10_amb_gobi_longleg_jerboa: {
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 3.35,
      sway: 0.054,
      lateral: 0.014,
      counter: 0.082,
      wingAsymmetry: 0.04,
      glideRatio: 0.1,
      wingLag: 0.4,
      tailLag: 0.88,
      crestLag: 0.19,
      curiosity: 0.41,
      breathHz: 1.12,
      breath: 0.003,
      idle: 'forage',
      windup: 0.21,
      strike: 0.12,
      recovery: 0.27,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'graze', 'attack_bite', 'attack_pounce',
      'attack_stomp', 'attack_tail_sweep', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_eave_house_swallows: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 3.85,
      sway: 0.044,
      lateral: 0.014,
      counter: 0.042,
      wingLag: 0.38,
      wingAsymmetry: 0.05,
      glideRatio: 0.56,
      tailLag: 0.46,
      crestLag: 0.18,
      curiosity: 0.33,
      breathHz: 1.08,
      breath: 0.003,
      idle: 'perch',
      windup: 0.19,
      strike: 0.11,
      recovery: 0.24,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land',
      'backstep', 'attack_pounce', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_cliff_grey_rockdove: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.92,
      sway: 0.046,
      lateral: 0.012,
      counter: 0.044,
      wingLag: 0.46,
      wingAsymmetry: 0.06,
      glideRatio: 0.44,
      tailLag: 0.5,
      crestLag: 0.21,
      curiosity: 0.29,
      breathHz: 0.86,
      breath: 0.004,
      idle: 'perch',
      windup: 0.23,
      strike: 0.13,
      recovery: 0.29,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'land', 'backstep', 'graze',
      'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_nightwood_longear_bat: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 3.65,
      sway: 0.052,
      lateral: 0.018,
      counter: 0.05,
      wingLag: 0.41,
      wingAsymmetry: 0.11,
      glideRatio: 0.28,
      tailLag: 0.44,
      crestLag: 0.17,
      curiosity: 0.39,
      breathHz: 1.15,
      breath: 0.003,
      idle: 'perch',
      windup: 0.2,
      strike: 0.11,
      recovery: 0.26,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'backstep',
      'attack_bite', 'attack_pounce', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_ridge_tree_sparrows: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 3.55,
      sway: 0.042,
      lateral: 0.011,
      counter: 0.038,
      wingLag: 0.42,
      wingAsymmetry: 0.05,
      glideRatio: 0.25,
      tailLag: 0.46,
      crestLag: 0.18,
      curiosity: 0.4,
      breathHz: 1.12,
      breath: 0.003,
      idle: 'forage',
      windup: 0.18,
      strike: 0.1,
      recovery: 0.23,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'land', 'backstep', 'graze',
      'attack_bite', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_riverbend_white_goose: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.04,
      sway: 0.068,
      lateral: 0.017,
      counter: 0.056,
      wingLag: 0.56,
      wingAsymmetry: 0.07,
      glideRatio: 0.46,
      tailLag: 0.52,
      crestLag: 0.32,
      curiosity: 0.3,
      breathHz: 0.58,
      breath: 0.005,
      idle: 'guard',
      windup: 0.31,
      strike: 0.16,
      recovery: 0.37,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'land', 'swim', 'dive', 'surface',
      'backstep', 'graze', 'roar', 'attack_bite', 'attack_wing_gust',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_tundra_snowy_owl: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.08,
      sway: 0.048,
      lateral: 0.014,
      counter: 0.05,
      wingLag: 0.58,
      wingAsymmetry: 0.06,
      glideRatio: 0.64,
      tailLag: 0.54,
      crestLag: 0.24,
      curiosity: 0.36,
      breathHz: 0.55,
      breath: 0.005,
      idle: 'guard',
      windup: 0.28,
      strike: 0.14,
      recovery: 0.34,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'backstep',
      'attack_bite', 'attack_pounce', 'attack_wing_gust',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_snowfield_ptarmigan: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.68,
      sway: 0.054,
      lateral: 0.013,
      counter: 0.046,
      wingLag: 0.48,
      wingAsymmetry: 0.06,
      glideRatio: 0.32,
      tailLag: 0.5,
      crestLag: 0.21,
      curiosity: 0.31,
      breathHz: 0.76,
      breath: 0.004,
      idle: 'forage',
      windup: 0.24,
      strike: 0.13,
      recovery: 0.29,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'graze',
      'attack_bite', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
});

function buildFourFoldWorldWing(wBone, s, side, cfg) {
  const foldNames = ['shoulder', 'inner', 'wrist', 'tip'];
  const { cuts, ridge, lead, chordAt, camber, minY, maxY, minZ, maxZ, sparMat, cuffMat, shadeFn, extraFn } = cfg;
  for (let i = 0; i < 4; i += 1) {
    const uStart = cuts[i];
    const uEnd = cuts[i + 1];
    const boneName = 'wing_' + side + '_' + foldNames[i];
    const parentName = i === 0 ? 'torso' : 'wing_' + side + '_' + foldNames[i - 1];
    const pivot = [s * uStart, ridge(uStart), lead(uStart)];
    const xLo = s < 0 ? -uEnd - 3 : uStart - 3;
    const xHi = s < 0 ? -uStart + 3 : uEnd + 3;
    wBone(boneName, parentName, pivot, [xLo, xHi, minY, maxY, minZ, maxZ], (wg) => {
      wg.ellipsoid(pivot[0], pivot[1], pivot[2] - 1, 2.1, 1.9, 2.3, cuffMat || sparMat);
      for (let u = uStart - 1; u <= uEnd; u += 1) {
        const along = (u - uStart) / Math.max(1, uEnd - uStart);
        const top = ridge(u);
        const front = lead(u);
        const chord = chordAt(u, i, along);
        let prevY = top;
        for (let dz = 0; dz <= chord; dz += 1) {
          const frac = dz / Math.max(1, chord);
          const drop = Math.round(camber * (frac * 0.68 + 0.32 * Math.sin(Math.PI * frac)));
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
      wg.line([[s * uStart, ridge(uStart), lead(uStart)], [s * uEnd, ridge(uEnd), lead(uEnd)]], sparMat, 1.15);
      if (extraFn) extraFn(wg, i, uStart, uEnd);
    });
  }
}

/* ============================================================================
 * 1. `c10_amb_lotus_pond_frogs` (荷塘青蛙群 — `quadruped`, `0.0065m`, 19 nodes)
 * Alert lotus-pond emerald marsh frog poised in a raised-chest croaking crouch:
 * emerald-jade dorsal skin with dark olive spots & golden dorsolateral ridges,
 * bulging golden-rimmed black eyes, inflated pearly-white throat vocal sac,
 * bronze tympanic crests (`ear_L/R`), and powerful Z-folded webbed jumping legs!
 * ========================================================================== */

function buildLotusPondFrog(id, ctx) {
  const lotusGreen = paint('scale', 0x16a34a);
  const mossOlive = paint('scale', 0x14532d);
  const limeRidge = paint('glaze', 0xa3e635);
  const creamBelly = paint('glaze', 0xfefce8);
  const vocalPearl = paint('glaze', 0xf8fafc);
  const bronzeDrum = paint('metal', 0xd97706);

  const frogSkin = (x, y, z) => {
    if (y < 10) return creamBelly(x, y, z);
    if (Math.abs(Math.abs(x) - 6) <= 1.1 && y > 15) return limeRidge(x, y, z);
    const spot = ((Math.floor(x / 2) * 7 + Math.floor(z / 2) * 11 + y) % 7) === 0;
    return spot ? mossOlive(x, y, z) : lotusGreen(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0065, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 11, -7], [-12, 12, 4, 20, -16, 2], (wg) => {
    wg.ellipsoid(0, 11.5, -6, 8.2, 6.4, 8.0, frogSkin);
    wg.ellipsoid(0, 13, -1, 7.6, 6.0, 3.2, frogSkin);
  });

  wBone('torso', 'pelvis', [0, 13, -1], [-12, 12, 6, 25, -5, 13], (wg) => {
    wg.sweep([[0, 13, -1, 8.2, 6.6, 5.5], [0, 18, 7, 7.6, 6.4, 5.8]], frogSkin);
  });

  wBone('neck_0', 'torso', [0, 19, 8], [-10, 10, 12, 27, 4, 16], (wg) => {
    wg.sweep([[0, 19, 8, 7.0, 5.8, 4.0], [0, 22, 12, 6.6, 5.4, 3.8]], frogSkin);
  });

  // Broad frog head with high-perched golden-rimmed black eyes (`head`)
  wBone('head', 'neck_0', [0, 22, 12], [-11, 11, 17, 33, 8, 25], (wg) => {
    wg.sweep([[0, 23.5, 13, 7.2, 4.8, 5.0], [0, 22.5, 20, 4.8, 3.4, 3.8]], frogSkin);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.8, 28, 16, 2.8, 3.0, 3.0, limeRidge);
      sculptEye(wg, s * 5.2, 28.5, 16.8, 2.1, 2.3, 2.3, 0x09090b, 0xfef08a);
    }
  });

  // Inflated pearly-white summer croaking vocal sac (`jaw`)
  wBone('jaw', 'head', [0, 19, 13], [-8, 8, 12, 23, 9, 23], (wg) => {
    wg.ellipsoid(0, 17.5, 16.5, 5.6, 4.2, 5.2, vocalPearl);
  });

  // Bronze tympanic ear-drum crests (`ear_L/R`) & webbed forelegs + Z-folded leaping hindlegs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6.5, 23.5, 13], [-11, 11, 20, 27, 10, 17], (wg) => {
      wg.ellipsoid(s * 7.2, 23.5, 13.5, 1.8, 2.2, 2.2, bronzeDrum);
    });

    // Raised front propping forelimbs
    wBone(`leg_F${side}_upper`, 'torso', [s * 6.5, 15, 7], [-14, 14, 7, 18, 3, 13], (wg) => {
      wg.sweep([[s * 6.5, 15, 7, 2.4, 2.6, 2.4], [s * 8.5, 8, 9.5, 2.1, 2.1, 2.1]], lotusGreen);
    });
    wBone(`leg_F${side}_lower`, `leg_F${side}_upper`, [s * 8.5, 8, 9.5], [-16, 16, 0, 11, 6, 18], (wg) => {
      wg.sweep([[s * 8.5, 8, 9.5, 2.0, 2.0, 2.0], [s * 8.0, 1.6, 12, 2.2, 1.5, 2.6]], lotusGreen);
      for (const tx of [-2, 0, 2]) {
        wg.line([[s * 8, 1.2, 12], [s * 8 + tx, 0.8, 15.8]], limeRidge, 1.05);
      }
    });

    // Powerful Z-folded crouched frog hindlegs
    wBone(`leg_B${side}_upper`, 'pelvis', [s * 7.5, 10, -7], [-17, 17, 6, 17, -13, 3], (wg) => {
      wg.sweep([[s * 7.5, 10, -7, 3.2, 3.4, 3.4], [s * 12.5, 12.5, -0.5, 2.8, 2.8, 3.0]], frogSkin);
    });
    wBone(`leg_B${side}_lower`, `leg_B${side}_upper`, [s * 12.5, 12.5, -1], [-18, 18, 0, 16, -12, 8], (wg) => {
      wg.sweep(
        [
          [s * 12.5, 12.5, -0.5, 2.5, 2.5, 2.6],
          [s * 11.5, 2.2, -7.5, 2.2, 2.0, 2.4],
          [s * 11.5, 1.4, 1.5, 3.0, 1.4, 3.6],
        ],
        lotusGreen
      );
      for (const tx of [-2.2, 0, 2.2]) {
        wg.line([[s * 11.5, 1.0, 2], [s * 11.5 + tx, 0.8, 6]], limeRidge, 1.05);
      }
    });
  }

  // Neat 3-segment amphibiousurostyle tail fold (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 9.5, -13], [-4, 4, 6, 13, -18, -10], (wg) => {
    wg.sweep([[0, 9.5, -13, 2.4, 2.0, 2.0], [0, 8.5, -15.5, 2.0, 1.8, 1.8]], mossOlive);
  });
  wBone('tail_1', 'tail_0', [0, 8.5, -15.5], [-4, 4, 5, 12, -20, -13], (wg) => {
    wg.sweep([[0, 8.5, -15.5, 1.9, 1.7, 1.8], [0, 7.8, -17.5, 1.7, 1.6, 1.7]], mossOlive);
  });
  wBone('tail_2', 'tail_1', [0, 7.8, -17.5], [-4, 4, 4, 11, -22, -15], (wg) => {
    wg.ellipsoid(0, 7.5, -18.8, 1.6, 1.5, 1.7, limeRidge);
  });

  return complete();
}

/* ============================================================================
 * 2. `c10_amb_alpine_bighorn_sheep` (高山弯角岩羊 — `quadruped`, `0.016m`, 20 nodes)
 * Powerful alpine cliff bighorn ram: granite-brown & slate winter coat, crisp
 * white rump patch & white hocks, cloven mountain hooves, and massive ribbed
 * ochre-amber horns curling in a full sweeping spiral beside the cheeks!
 * ========================================================================== */

function buildAlpineBighornSheep(id, ctx) {
  const cragBrown = paint('fur', 0x6b5344);
  const slateWool = paint('fur', 0x473930);
  const snowRump = paint('fur', 0xf8fafc);
  const creamBelly = paint('fur', 0xe7e5e4);
  const hornAmber = paint('timber', 0xc28e46);
  const hornRidge = paint('scale', 0x784b1a);
  const darkHoof = paint('scale', 0x1c1917);

  const sheepCoat = (x, y, z) => {
    if (z < -20 && y > 28) return snowRump(x, y, z);
    if (y < 29) return creamBelly(x, y, z);
    return y > 44 ? slateWool(x, y, z) : cragBrown(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.016, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 36, -14], [-14, 14, 24, 49, -28, 1], (wg) => {
    wg.ellipsoid(0, 37, -14, 10.2, 9.6, 12.2, sheepCoat);
    wg.ellipsoid(0, 37, -3, 9.4, 9.0, 3.8, sheepCoat);
  });

  wBone('torso', 'pelvis', [0, 37, -3], [-15, 15, 24, 52, -7, 22], (wg) => {
    wg.ellipsoid(0, 38, 7, 11.4, 10.6, 13.6, sheepCoat);
    wg.ellipsoid(0, 35, 15, 8.8, 8.6, 5.8, slateWool); // muscular ram brisket
  });

  wBone('neck_0', 'torso', [0, 44, 16], [-10, 10, 36, 58, 11, 26], (wg) => {
    wg.sweep([[0, 43, 16, 7.6, 8.0, 5.8], [0, 53, 21, 6.4, 6.8, 5.2]], slateWool);
  });
  wBone('neck_1', 'neck_0', [0, 53, 21], [-9, 9, 49, 66, 16, 30], (wg) => {
    wg.sweep([[0, 53, 21, 6.2, 6.4, 5.0], [0, 60, 25, 5.4, 5.6, 4.8]], cragBrown);
  });

  // Ram skull crowned with massive 1.5-turn ribbed spiral bighorn horns (`head`)
  wBone('head', 'neck_1', [0, 60, 25], [-20, 20, 49, 77, 12, 43], (wg) => {
    wg.ellipsoid(0, 62, 28, 6.2, 6.0, 6.6, cragBrown);
    wg.sweep([[0, 59, 32, 4.4, 4.0, 4.2], [0, 57.5, 38.5, 3.2, 2.8, 2.8]], snowRump);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 5.2, 63, 30, 1.5, 1.8, 2.0, 0xd97706, 0xffffff);
      // Sweeping ribbed spiral bighorn ram horn!
      wg.sweep(
        [
          [s * 3.5, 66, 27, 3.8, 3.8, 3.8],
          [s * 9.5, 73, 23, 3.5, 3.5, 3.5],
          [s * 14.5, 68, 16, 3.1, 3.1, 3.1],
          [s * 15.5, 57, 18, 2.6, 2.6, 2.6],
          [s * 13.5, 53, 27, 2.1, 2.1, 2.1],
          [s * 12.0, 58, 33, 1.5, 1.5, 1.5],
        ],
        (x, y, z) => (((Math.abs(x) + y + z) % 3 === 0) ? hornRidge(x, y, z) : hornAmber(x, y, z))
      );
    }
  });

  wBone('jaw', 'head', [0, 56, 30], [-6, 6, 52, 60, 27, 40], (wg) => {
    wg.sweep([[0, 56.5, 30.5, 3.0, 1.8, 3.2], [0, 55.5, 37, 2.2, 1.6, 2.6]], creamBelly);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5.5, 63, 25], [-13, 13, 60, 68, 21, 29], (wg) => {
      wg.sweep([[s * 5.5, 63, 25, 1.8, 1.8, 1.8], [s * 9.5, 64.5, 24, 1.5, 2.0, 1.6]], cragBrown);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 13 : -15;
      const lx = s * 7.2;
      const bend = front ? -1.5 : 3;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 31, lz], [-14, 14, 14, 36, lz - 7, lz + 7], (wg) => {
        wg.sweep([[lx, 31, lz, 3.8, 5.0, 4.0], [lx, 16, lz + bend, 2.5, 2.6, 2.6]], cragBrown);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 16, lz + bend], [-13, 13, 0, 19, lz - 6, lz + 8], (wg) => {
        wg.sweep([[lx, 16, lz + bend, 2.3, 2.3, 2.3], [lx, 3, lz, 2.1, 2.0, 2.2]], creamBelly);
        wg.box(lx - 2, 0, lz - 2, lx + 2, 3, lz + 3, darkHoof);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 39, -24], [-5, 5, 34, 43, -30, -21], (wg) => {
    wg.sweep([[0, 39, -24, 2.6, 2.6, 2.4], [0, 36, -27.5, 2.4, 2.4, 2.4]], snowRump);
  });
  wBone('tail_1', 'tail_0', [0, 36, -27.5], [-5, 5, 31, 39, -33, -24], (wg) => {
    wg.sweep([[0, 36, -27.5, 2.3, 2.3, 2.2], [0, 33, -29.5, 2.1, 2.1, 2.1]], slateWool);
  });
  wBone('tail_2', 'tail_1', [0, 33, -29.5], [-4, 4, 28, 36, -35, -26], (wg) => {
    wg.ellipsoid(0, 31, -30.5, 2.0, 2.4, 2.0, slateWool);
  });

  return complete();
}

/* ============================================================================
 * 3. `c10_amb_dune_fennec_fox` (沙丘耳廓小狐 — `quadruped`, `0.0085m`, 19 nodes)
 * Petite Sahara-cream desert fennec fox: pale sand-gold coat, snowy cheeks & belly,
 * enormous radiating peach-lined fan ears (`ear_L/R`), big dark nocturnal eyes,
 * and a plush charcoal-tipped desert brush tail!
 * ========================================================================== */

function buildDuneFennecFox(id, ctx) {
  const sandCream = paint('fur', 0xfde68a);
  const duneGold = paint('fur', 0xd97706);
  const desertBuff = paint('fur', 0xfef3c7);
  const pureWhite = paint('fur', 0xffffff);
  const innerRose = paint('fur', 0xfda4af);
  const darkTip = paint('fur', 0x1e293b);

  const fennecCoat = (x, y, z) => {
    if (y < 14) return pureWhite(x, y, z);
    return y > 21 ? duneGold(x, y, z) : ((x + z) & 1) === 0 ? sandCream(x, y, z) : desertBuff(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0085, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 17, -8], [-11, 11, 10, 24, -17, 2], (wg) => {
    wg.ellipsoid(0, 17.5, -8, 6.2, 5.8, 7.6, fennecCoat);
    wg.ellipsoid(0, 17.5, -2, 5.6, 5.4, 3.0, fennecCoat);
  });

  wBone('torso', 'pelvis', [0, 17, -2], [-11, 11, 10, 25, -5, 14], (wg) => {
    wg.ellipsoid(0, 18, 4, 6.6, 6.0, 8.6, fennecCoat);
    wg.ellipsoid(0, 16.5, 10.5, 5.0, 4.8, 3.6, pureWhite);
  });

  wBone('neck_0', 'torso', [0, 20, 10], [-8, 8, 15, 28, 6, 17], (wg) => {
    wg.sweep([[0, 20, 10, 4.8, 4.8, 3.8], [0, 25, 13, 4.4, 4.4, 3.6]], sandCream);
  });

  wBone('head', 'neck_0', [0, 25, 13], [-9, 9, 20, 34, 8, 26], (wg) => {
    wg.ellipsoid(0, 27, 15, 5.8, 5.2, 5.6, (x, y, z) =>
      y < 26.5 && Math.abs(x) > 2 ? pureWhite(x, y, z) : sandCream(x, y, z)
    );
    wg.sweep([[0, 25, 18, 3.2, 2.6, 3.0], [0, 24.5, 23, 1.7, 1.6, 2.0]], pureWhite);
    wg.ellipsoid(0, 25, 24.2, 1.4, 1.2, 1.3, 0x1e293b);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.0, 28, 18.5, 1.7, 2.0, 2.0, 0x29180d, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 23, 17], [-5, 5, 20, 26, 14, 24], (wg) => {
    wg.sweep([[0, 23.4, 17, 2.6, 1.7, 2.5], [0, 23.2, 22, 1.6, 1.4, 2.0]], pureWhite);
  });

  // Oversized fan-shaped desert fennec ears (`ear_L/R`, flaring to x = ±14, y = 45!) & dainty paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 30, 14], [-16, 16, 27, 47, 9, 19], (wg) => {
      wg.ellipsoid(s * 4, 30, 14, 2.4, 2.4, 2.0, duneGold);
      wg.vane(
        [s * 3.5, 30, 14],
        [s * 13.5, 44.5, 13],
        [s * 9.5, 32, 14.5],
        sandCream,
        duneGold,
        1.3
      );
      wg.vane(
        [s * 4.5, 31.5, 15],
        [s * 12.0, 42.5, 14],
        [s * 8.5, 33, 15.2],
        innerRose,
        pureWhite,
        0.95
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 9 : -9;
      const lx = s * 4.8;
      const bend = front ? -1 : 2;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 14, lz], [-11, 11, 6, 18, lz - 5, lz + 5], (wg) => {
        wg.sweep([[lx, 14, lz, 2.5, 3.2, 2.6], [lx, 8, lz + bend, 1.9, 2.0, 2.0]], sandCream);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 8, lz + bend], [-11, 11, 0, 11, lz - 4, lz + 6], (wg) => {
        wg.sweep([[lx, 8, lz + bend, 1.8, 1.8, 1.8], [lx, 1.8, lz + 0.5, 1.8, 1.6, 2.0]], desertBuff);
        wg.ellipsoid(lx, 1.2, lz + 1.5, 2.1, 1.2, 2.5, pureWhite);
      });
    }
  }

  // Fluffy desert brush tail with signature charcoal-black tip (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 18, -14], [-7, 7, 13, 24, -23, -11], (wg) => {
    wg.sweep([[0, 18, -14, 3.0, 3.0, 2.8], [0, 19.5, -20.5, 4.4, 4.4, 4.0]], sandCream);
  });
  wBone('tail_1', 'tail_0', [0, 19.5, -20.5], [-8, 8, 14, 26, -30, -17], (wg) => {
    wg.sweep([[0, 19.5, -20.5, 4.4, 4.4, 4.0], [0, 21, -27.5, 4.0, 4.0, 3.8]], duneGold);
  });
  wBone('tail_2', 'tail_1', [0, 21, -27.5], [-7, 7, 16, 27, -36, -24], (wg) => {
    wg.sweep([[0, 21, -27.5, 3.6, 3.6, 3.4], [0, 22.5, -33.5, 2.2, 2.2, 2.4]], darkTip);
  });

  return complete();
}

/* ============================================================================
 * 4. `c10_amb_redrock_sun_lizard` (红岩晒阳岩蜥 — `quadruped`, `0.0065m`, 19 nodes)
 * Basking red-sandstone agamid lizard in a proud high-chest push-up posture:
 * terracotta-crimson & golden-ochre diamond-patterned scales, inflated orange
 * throat dewlap, flared spiny cheek frills (`ear_L/R`) & sweeping banded tail!
 * ========================================================================== */

function buildRedrockSunLizard(id, ctx) {
  const redrockScale = paint('scale', 0xb91c1c);
  const burntSienna = paint('scale', 0x7c2d12);
  const sunGold = paint('scale', 0xf59e0b);
  const dewlapOrange = paint('glaze', 0xf97316);
  const sandBelly = paint('scale', 0xfef3c7);

  const agamidSkin = (x, y, z) => {
    if (y < 9) return sandBelly(x, y, z);
    const diamond = (Math.abs(x) + Math.abs(Math.floor(z / 2))) % 5 === 0;
    if (diamond && y > 13) return sunGold(x, y, z);
    return ((Math.floor(z / 4) & 1) === 0) ? redrockScale(x, y, z) : burntSienna(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0065, 'quadruped', ctx, {
    solve(n, t, clip) {
      if ((clip === 'walk' || clip === 'run') && (n.name === 'torso' || n.name === 'pelvis')) {
        n.rotation.y += 0.11 * Math.sin(t * (clip === 'run' ? 9 : 5));
      }
    },
  });

  wBone('pelvis', 'root', [0, 10, -8], [-11, 11, 4, 18, -17, 2], (wg) => {
    wg.ellipsoid(0, 10.5, -8, 6.8, 4.8, 7.8, agamidSkin);
    wg.ellipsoid(0, 11.5, -2, 6.4, 4.6, 3.2, agamidSkin);
  });

  // High-propped sun-basking agamid forebody (`torso` ascending toward +Z)
  wBone('torso', 'pelvis', [0, 12, -2], [-12, 12, 5, 23, -5, 14], (wg) => {
    wg.sweep([[0, 11.5, -1, 7.2, 5.0, 5.5], [0, 16.5, 9, 7.0, 5.4, 5.8]], agamidSkin);
    // Dorsal sun-gold spiny crest ridge
    for (let cz = -2; cz <= 10; cz += 3) {
      wg.ellipsoid(0, 18 + Math.round(cz * 0.35), cz, 1.2, 2.2, 1.4, sunGold);
    }
  });

  // Raised basking neck with bright orange pleated throat dewlap (`neck_0`)
  wBone('neck_0', 'torso', [0, 19, 11], [-10, 10, 11, 28, 7, 19], (wg) => {
    wg.sweep([[0, 18.5, 11, 5.8, 5.0, 3.8], [0, 23.5, 15.5, 5.2, 4.8, 3.8]], agamidSkin);
    wg.ellipsoid(0, 16, 14.5, 2.4, 4.2, 3.6, dewlapOrange);
  });

  wBone('head', 'neck_0', [0, 23.5, 15.5], [-10, 10, 19, 32, 11, 28], (wg) => {
    wg.sweep([[0, 25, 16.5, 5.8, 4.4, 4.6], [0, 24.5, 22, 4.2, 3.4, 3.8], [0, 23.8, 25.5, 2.4, 2.2, 2.2]], redrockScale);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.4, 26.5, 19.5, 1.6, 1.8, 1.9, 0xfacc15, 0x111827);
    }
  });

  wBone('jaw', 'head', [0, 21.5, 17.5], [-6, 6, 18, 25, 14, 26], (wg) => {
    wg.sweep([[0, 21.8, 17.5, 3.8, 1.8, 3.4], [0, 21.8, 24, 2.1, 1.5, 2.4]], dewlapOrange);
  });

  // Flared orange-gold spiny cheek frills (`ear_L/R`) & sprawled desert rock-climbing legs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5.5, 24.5, 16], [-15, 15, 20, 31, 10, 19], (wg) => {
      wg.ellipsoid(s * 5.5, 24.5, 16, 1.8, 1.8, 1.8, redrockScale);
      wg.vane([s * 5.5, 25, 16.5], [s * 12.5, 29.5, 12.5], [s * 11, 21.5, 12], dewlapOrange, sunGold, 1.1);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 9 : -8;
      const hipY = front ? 15 : 10;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 6.5, hipY, lz], [-18, 18, 6, hipY + 4, lz - 6, lz + 6], (wg) => {
        wg.sweep([[s * 6.5, hipY, lz, 2.6, 2.6, 2.8], [s * 13.5, hipY - 4, lz + (front ? 1.5 : -1.5), 2.3, 2.3, 2.4]], redrockScale);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 13.5, hipY - 4, lz + (front ? 1 : -1)], [-20, 20, 0, hipY, lz - 6, lz + 8], (wg) => {
        const bz = lz + (front ? 1 : -1);
        wg.sweep([[s * 13.5, hipY - 4, bz, 2.1, 2.1, 2.2], [s * 14.5, 1.8, bz + 1, 2.2, 1.7, 2.4]], burntSienna);
        for (const tx of [-2, 0, 2]) {
          wg.line([[s * 14.5, 1.2, bz + 1], [s * 14.5 + tx, 0.8, bz + 5]], sunGold, 1.05);
        }
      });
    }
  }

  // Long sweeping banded rock-lizard tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 10, -15], [-7, 7, 5, 15, -26, -12], (wg) => {
    wg.sweep([[0, 10, -15, 4.4, 3.6, 3.4], [1.5, 8.5, -23.5, 3.6, 3.0, 3.2]], agamidSkin);
  });
  wBone('tail_1', 'tail_0', [1.5, 8.5, -23.5], [-6, 8, 3, 13, -34, -20], (wg) => {
    wg.sweep([[1.5, 8.5, -23.5, 3.4, 2.8, 3.0], [-1.5, 6.5, -31.5, 2.5, 2.2, 2.8]], agamidSkin);
  });
  wBone('tail_2', 'tail_1', [-1.5, 6.5, -31.5], [-6, 5, 1, 10, -41, -28], (wg) => {
    wg.sweep([[-1.5, 6.5, -31.5, 2.3, 2.0, 2.5], [0, 4.5, -38.5, 1.4, 1.3, 2.0]], sunGold);
  });

  return complete();
}

/* ============================================================================
 * 5. `c10_amb_brook_little_beaver` (溪涧小河狸 — `quadruped`, `0.0105m`, 19 nodes)
 * Plump mountain-brook beaver: dense chestnut-walnut waterproof fur, stout whiskered
 * muzzle with prominent bright-orange wood-carving incisors, nimble grasping paws,
 * and a wide flattened cross-hatched slate-charcoal paddle tail!
 * ========================================================================== */

function buildBrookLittleBeaver(id, ctx) {
  const chestnutFur = paint('fur', 0x6b381d);
  const darkWalnut = paint('fur', 0x45220f);
  const buffBelly = paint('fur', 0xd6b899);
  const orangeIncisor = paint('glaze', 0xf97316);
  const paddleSlate = paint('scale', 0x27272a);
  const paddleGroove = paint('scale', 0x3f3f46);

  const beaverCoat = (x, y, z) => {
    if (y < 12 && Math.abs(x) < 7) return buffBelly(x, y, z);
    return y > 20 ? darkWalnut(x, y, z) : chestnutFur(x, y, z);
  };

  const paddleShader = (x, y, z) =>
    ((Math.abs(x + z) % 3 === 0) || (Math.abs(x - z) % 3 === 0))
      ? paddleGroove(x, y, z)
      : paddleSlate(x, y, z);

  const { wBone, complete } = createWorldRig(id, 0.0105, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 15, -9], [-14, 14, 6, 26, -20, 2], (wg) => {
    wg.ellipsoid(0, 15.5, -9, 10.2, 8.8, 10.0, beaverCoat);
    wg.ellipsoid(0, 15.5, -2, 9.6, 8.4, 3.6, beaverCoat);
  });

  wBone('torso', 'pelvis', [0, 16, -2], [-14, 14, 7, 27, -6, 15], (wg) => {
    wg.ellipsoid(0, 16.5, 4, 9.8, 8.6, 9.6, beaverCoat);
  });

  wBone('neck_0', 'torso', [0, 20, 10], [-10, 10, 13, 29, 6, 18], (wg) => {
    wg.sweep([[0, 19.5, 10, 7.4, 6.8, 4.5], [0, 24, 14, 6.6, 6.2, 4.2]], beaverCoat);
  });

  // Stout whiskered beaver head with bright-orange chisel incisors (`head`)
  wBone('head', 'neck_0', [0, 24, 14], [-10, 10, 18, 34, 9, 27], (wg) => {
    wg.ellipsoid(0, 26.5, 16.5, 6.8, 6.0, 6.2, chestnutFur);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.6, 24.8, 21.5, 2.8, 2.4, 2.4, buffBelly);
      sculptEye(wg, s * 4.8, 28, 19, 1.5, 1.7, 1.8, 0x1c1917, 0xffffff);
    }
    wg.ellipsoid(0, 26.2, 23.2, 2.0, 1.5, 1.6, 0x18181b);
    // Pair of bright-orange chisel upper incisors!
    wg.box(-2, 21, 22, 2, 24, 23, orangeIncisor);
  });

  wBone('jaw', 'head', [0, 21.5, 17], [-6, 6, 18, 25, 14, 25], (wg) => {
    wg.sweep([[0, 21.8, 17.5, 3.6, 1.8, 2.8], [0, 21.5, 21.5, 2.6, 1.6, 2.2]], darkWalnut);
  });

  // Small neat rounded beaver ears (`ear_L/R`) & grasping forepaws / webbed hindfeet
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 29, 16], [-10, 10, 26, 34, 12, 19], (wg) => {
      wg.sweep([[s * 4.5, 28.5, 16, 1.8, 1.8, 1.6], [s * 6.4, 30.8, 15.5, 1.7, 2.0, 1.6]], darkWalnut);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 9 : -9;
      const lx = s * (front ? 6.2 : 7.6);
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 12, lz], [-14, 14, 4, 16, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 12, lz, 3.0, 3.6, 3.2], [lx, 6, lz + (front ? 0.5 : 1), 2.5, 2.5, 2.6]], darkWalnut);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 6, lz + 1], [-15, 15, 0, 9, lz - 5, lz + 8], (wg) => {
        wg.sweep([[lx, 6, lz + 1, 2.3, 2.2, 2.4], [lx, 1.5, lz + 2.5, front ? 2.2 : 3.2, 1.5, front ? 2.6 : 3.6]], paddleSlate);
      });
    }
  }

  // Signature wide flattened cross-hatched beaver paddle tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 11, -17], [-9, 9, 6, 15, -26, -14], (wg) => {
    wg.sweep([[0, 11, -17, 4.8, 2.4, 3.0], [0, 8.5, -23.5, 6.2, 1.9, 3.4]], paddleShader);
  });
  wBone('tail_1', 'tail_0', [0, 8.5, -23.5], [-10, 10, 4, 12, -34, -20], (wg) => {
    wg.sweep([[0, 8.5, -23.5, 6.4, 1.8, 3.4], [0, 6.5, -31, 6.0, 1.7, 3.4]], paddleShader);
  });
  wBone('tail_2', 'tail_1', [0, 6.5, -31], [-9, 9, 2, 10, -40, -28], (wg) => {
    wg.sweep([[0, 6.5, -31, 5.6, 1.6, 3.2], [0, 5.2, -36.5, 3.6, 1.5, 2.6]], paddleShader);
  });

  return complete();
}

/* ============================================================================
 * 6. `c10_amb_gobi_longleg_jerboa` (戈壁长腿跳鼠 — `quadruped`, `0.0062m`, 19 nodes)
 * Gobi kangaroo-jerboa: round fluffy desert-buff body with white hip band, huge
 * upright rabbit-like ears (`ear_L/R`), dainty tucked forepaws, elongated Z-spring
 * jumping hindlegs, and a long sweeping black-and-white tufted balance tail!
 * ========================================================================== */

function buildGobiLonglegJerboa(id, ctx = {}) {
  const gobiSand = paint('fur', 0xeab308);
  const warmTawny = paint('fur', 0xca8a04);
  const snowBelly = paint('fur', 0xf8fafc);
  const roseEar = paint('fur', 0xfda4af);
  const tuftBlack = paint('fur', 0x18181b);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_gobi_longleg_jerboa;

  const jerboaCoat = (x, y, z) => {
    if (y < 12 || (z < -3 && y > 15 && y < 20 && Math.abs(x) > 4)) return snowBelly(x, y, z);
    return y > 20 ? warmTawny(x, y, z) : gobiSand(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0062, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('pelvis', 'root', [0, 17, -5], [-11, 11, 9, 25, -13, 3], (wg) => {
    wg.ellipsoid(0, 17.5, -5, 7.2, 6.8, 7.2, jerboaCoat);
    wg.ellipsoid(0, 16.5, 0, 6.6, 6.2, 3.2, jerboaCoat);
  });

  // Agile forward-poised foraging forebody so all 4 limbs land cleanly at y = 0 (footGap = 0)
  wBone('torso', 'pelvis', [0, 15, 0], [-11, 11, 8, 24, -4, 11], (wg) => {
    wg.ellipsoid(0, 15.5, 4, 6.6, 6.2, 6.8, jerboaCoat);
  });

  wBone('neck_0', 'torso', [0, 19, 7], [-8, 8, 14, 26, 3, 13], (wg) => {
    wg.sweep([[0, 19, 7, 5.0, 4.8, 3.6], [0, 23, 9.5, 4.6, 4.6, 3.6]], jerboaCoat);
  });

  wBone('head', 'neck_0', [0, 23, 9.5], [-9, 9, 18, 32, 5, 21], (wg) => {
    wg.ellipsoid(0, 25, 11.5, 5.8, 5.2, 5.8, gobiSand);
    wg.sweep([[0, 23.5, 14.5, 3.4, 2.6, 2.6], [0, 23.2, 18, 2.0, 1.7, 2.0]], snowBelly);
    wg.ellipsoid(0, 23.8, 19, 1.3, 1.2, 1.3, roseEar);
    // Recessed rose palate, rodent upper incisors & closed pharyngeal throat wall
    wg.box(-1, 21, 14, 1, 22, 17, palateCol);
    wg.box(-1, 21, 18, 1, 22, 18, 0xfef9c3);
    wg.box(-2, 20, 12, 2, 23, 13, throatCol);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.4, 26, 13.8, 1.8, 2.1, 2.1, 0x0f172a, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 21.5, 12.5], [-5, 5, 17, 25, 9, 19], (wg) => {
    wg.ellipsoid(0, 21.5, 12.5, 2.2, 1.8, 2.0, throatCol);
    wg.sweep([[0, 21.2, 12.5, 2.7, 1.6, 2.4], [0, 20.5, 16.5, 1.8, 1.3, 1.8]], snowBelly);
    wg.box(-1, 21, 13, 1, 22, 16, tongueCol);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone('ear_' + side, 'head', [s * 4, 28.5, 10.5], [-13, 13, 25, 42, 6, 15], (wg) => {
      wg.sweep(
        [
          [s * 4, 28.5, 10.5, 2.0, 2.0, 1.8],
          [s * 7.5, 34.5, 9.8, 2.4, 3.0, 1.6],
          [s * 9.0, 39.5, 9.2, 1.7, 2.2, 1.4],
        ],
        warmTawny
      );
      wg.ellipsoid(s * 7.2, 34.5, 10.8, 1.5, 2.8, 1.0, roseEar);
    });

    // Slender grounded foraging forepaws touching exact integer y = 0
    wBone('leg_F' + side + '_upper', 'torso', [s * 4.2, 11, 6.5], [-9, 9, 4, 15, 3, 12], (wg) => {
      wg.sweep([[s * 4.2, 11, 6.5, 2.0, 2.2, 2.0], [s * 4.2, 5.5, 8.5, 1.7, 1.8, 1.8]], gobiSand);
    });
    wBone('leg_F' + side + '_lower', 'leg_F' + side + '_upper', [s * 4.2, 5.5, 8.5], [-9, 9, 0, 9, 5, 15], (wg) => {
      wg.sweep([[s * 4.2, 5.5, 8.5, 1.6, 1.6, 1.6], [s * 4.2, 1.8, 10.2, 1.5, 1.3, 1.7]], snowBelly);
      wg.box(s * 4 - 1, 0, 9, s * 4 + 1, 1, 12, snowBelly);
    });

    // Long spring-loaded Z-folded kangaroo hindlegs grounded at exact integer y = 0
    wBone('leg_B' + side + '_upper', 'pelvis', [s * 6.5, 15, -5], [-13, 13, 6, 19, -13, 2], (wg) => {
      wg.sweep([[s * 6.5, 15, -5, 2.8, 3.4, 3.0], [s * 7.8, 9.5, -10, 2.1, 2.2, 2.2]], gobiSand);
    });
    wBone('leg_B' + side + '_lower', 'leg_B' + side + '_upper', [s * 7.8, 9.5, -10], [-14, 14, 0, 13, -13, 9], (wg) => {
      wg.sweep(
        [
          [s * 7.8, 9.5, -10, 1.9, 1.9, 1.9],
          [s * 7.8, 2.2, -1, 1.8, 1.5, 2.0],
          [s * 7.8, 1.8, 5.2, 2.1, 1.3, 2.6],
        ],
        snowBelly
      );
      wg.box(Math.round(s * 7.8) - 2, 0, -1, Math.round(s * 7.8) + 2, 1, 7, snowBelly);
    });
  }

  wBone('tail_0', 'pelvis', [0, 15, -11], [-5, 5, 6, 19, -22, -8], (wg) => {
    wg.sweep([[0, 15, -11, 2.1, 2.1, 2.1], [0, 9.5, -19.5, 1.8, 1.8, 1.9]], gobiSand);
  });
  wBone('tail_1', 'tail_0', [0, 9.5, -19.5], [-5, 5, 4, 14, -30, -17], (wg) => {
    wg.sweep([[0, 9.5, -19.5, 1.8, 1.8, 1.8], [0, 11.5, -27.5, 2.2, 2.0, 2.2]], tuftBlack);
  });
  wBone('tail_2', 'tail_1', [0, 11.5, -27.5], [-6, 6, 9, 20, -37, -24], (wg) => {
    wg.sweep(
      [[0, 11.5, -27.5, 2.6, 2.2, 2.4], [0, 16, -34, 3.2, 2.2, 2.8]],
      (x, y, z) => (z < -31 ? snowBelly(x, y, z) : tuftBlack(x, y, z))
    );
  });

  return complete();
}

/* ============================================================================
 * 7. c10_amb_eave_house_swallows (屋檐家燕群 - avian, 0.0062m, 4-fold wings, D)
 * ========================================================================== */

function buildEaveHouseSwallow(id, ctx = {}) {
  const cobaltBack = paint('feather', 0x1e3a8a);
  const navyWing = paint('feather', 0x172554);
  const rufousThroat = paint('feather', 0xb91c1c);
  const creamBelly = paint('feather', 0xf8fafc);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_eave_house_swallows;

  const swallowTorso = (x, y, z) => {
    if (y < 14 && z < 6) return creamBelly(x, y, z);
    if (z > 5 && y < 19) return cobaltBack(x, y, z);
    return y > 16 ? cobaltBack(x, y, z) : creamBelly(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0062, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('torso', 'root', [0, 16, 0], [-10, 10, 8, 24, -12, 12], (wg) => {
    wg.ellipsoid(0, 16, 0, 6.8, 6.6, 9.6, swallowTorso);
  });

  wBone('neck_0', 'torso', [0, 20, 7], [-7, 7, 16, 26, 3, 13], (wg) => {
    wg.sweep([[0, 20, 7, 5.2, 4.6, 4.2], [0, 23, 10, 4.8, 4.4, 4.0]], (x, y, z) =>
      y < 22 && z > 8 ? rufousThroat(x, y, z) : cobaltBack(x, y, z)
    );
  });

  wBone('head', 'neck_0', [0, 23, 10], [-8, 8, 19, 31, 6, 22], (wg) => {
    wg.ellipsoid(0, 25, 12.5, 5.4, 4.8, 5.6, (x, y, z) =>
      z > 14 && (y < 24.5 || y > 26.5) ? rufousThroat(x, y, z) : cobaltBack(x, y, z)
    );
    wg.sweep([[0, 25, 17, 2.0, 1.3, 1.8], [0, 24.7, 20.6, 1.0, 1.0, 1.5]], 0x0f172a);
    wg.box(-1, 24, 17, 1, 24, 19, palateCol);
    wg.box(-2, 23, 15, 2, 25, 16, throatCol);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.2, 25.8, 14.5, 1.4, 1.6, 1.6, 0x09090b, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 23.5, 16.5], [-4, 4, 20, 27, 13, 23], (wg) => {
    wg.ellipsoid(0, 23.8, 16.5, 2.0, 1.6, 1.8, throatCol);
    wg.sweep([[0, 23.6, 16.8, 1.9, 1.3, 1.8], [0, 23.6, 20.2, 1.0, 1.0, 1.5]], 0x0f172a);
    wg.box(0, 24, 17, 0, 24, 19, tongueCol);
  });

  const swallowWingCfg = {
    cuts: [5, 10, 16, 22, 28],
    ridge: (u) => 18 + Math.round(4 * ((u - 5) / 23)),
    lead: (u) => 5 - Math.round(12 * Math.pow((u - 5) / 23, 1.15)),
    chordAt: (u) => Math.max(3, Math.round(11 * (1 - ((u - 5) / 23) * 0.72))),
    camber: 2,
    minY: 12,
    maxY: 27,
    minZ: -18,
    maxZ: 9,
    sparMat: cobaltBack,
    cuffMat: cobaltBack,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      return foldIdx >= 2 || dz >= chord - 1 ? navyWing(wx, wy, wz) : cobaltBack(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldWorldWing(wBone, s, side, swallowWingCfg);

    wBone('leg_' + side + '_upper', 'torso', [s * 3, 10, 1], [-7, 7, 4, 13, -3, 6], (wg) => {
      wg.sweep([[s * 3, 10, 1, 1.8, 2.2, 1.8], [s * 3.5, 5, 1.5, 1.6, 1.7, 1.6]], creamBelly);
    });
    wBone('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 3.5, 5, 1.5], [-8, 8, 0, 8, -3, 8], (wg) => {
      const lx = Math.round(s * 3.5);
      wg.sweep([[s * 3.5, 5, 1.5, 1.5, 1.5, 1.5], [s * 3.5, 1.8, 2, 1.5, 1.3, 1.7]], 0x334155);
      for (const tx of [-1, 0, 1]) {
        wg.box(lx + tx, 0, 2, lx + tx, 1, 5, 0x1e293b);
      }
      wg.box(lx, 0, 0, lx, 1, 2, 0x1e293b);
    });
  }

  wBone('tail_0', 'torso', [0, 15, -8], [-7, 7, 11, 19, -18, -5], (wg) => {
    wg.sweep([[0, 15, -8, 3.8, 2.0, 2.6], [0, 14.5, -15, 4.8, 1.8, 2.8]], (x, y, z) =>
      Math.abs(x) === 2 && z < -12 ? creamBelly(x, y, z) : navyWing(x, y, z)
    );
  });
  wBone('tail_1', 'tail_0', [0, 14.5, -15], [-10, 10, 11, 21, -33, -12], (wg) => {
    wg.ellipsoid(0, 14.5, -15, 3.8, 1.8, 2.2, navyWing);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 2.5, 14.5, -15, 2.0, 1.6, 2.2], [s * 7.5, 18, -30, 1.3, 1.3, 2.2]], navyWing);
    }
  });

  return complete();
}

/* ============================================================================
 * 8. c10_amb_ridge_tree_sparrows (田埂麻雀群 - avian, 0.006m, 4-fold wings, D)
 * ========================================================================== */

function buildRidgeTreeSparrow(id, ctx = {}) {
  const chestnutCap = paint('feather', 0x7c2d12);
  const russetBack = paint('feather', 0x9a3412);
  const streakDark = paint('feather', 0x292524);
  const buffBelly = paint('feather', 0xe7e5e4);
  const whiteCheek = paint('feather', 0xffffff);
  const footAmber = paint('timber', 0xb45309);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_ridge_tree_sparrows;

  const sparrowTorso = (x, y, z) => {
    if (z > 1 || y < 14) return buffBelly(x, y, z);
    return ((x + z) % 3 === 0) ? streakDark(x, y, z) : russetBack(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.006, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('torso', 'root', [0, 17, 0], [-11, 11, 8, 27, -12, 12], (wg) => {
    wg.ellipsoid(0, 17.5, 0, 8.6, 8.6, 9.2, sparrowTorso);
  });

  wBone('neck_0', 'torso', [0, 24, 3], [-8, 8, 20, 30, -3, 10], (wg) => {
    wg.sweep([[0, 24, 3, 6.2, 4.4, 5.8], [0, 28, 4.5, 5.8, 4.2, 5.6]], whiteCheek);
  });

  // Tree sparrow head: mahogany crown, black throat bib, upper beak, palate & closed throat
  wBone('head', 'neck_0', [0, 28, 4.5], [-10, 10, 25, 39, -4, 18], (wg) => {
    wg.ellipsoid(0, 31.5, 5.5, 6.6, 6.0, 6.6, (x, y, z) => {
      if (y > 33 || z < 3) return chestnutCap(x, y, z);
      if (z > 8.5 && Math.abs(x) < 2.6 && y < 30.5) return streakDark(x, y, z);
      return whiteCheek(x, y, z);
    });
    wg.sweep([[0, 31.6, 11, 2.0, 1.4, 1.8], [0, 31.0, 15.4, 1.0, 1.0, 1.5]], streakDark);
    wg.box(-1, 31, 11, 1, 31, 14, palateCol);
    wg.box(-2, 30, 9, 2, 32, 10, throatCol);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 30, 6, 1.8, 1.8, 1.8, streakDark);
      sculptEye(wg, s * 5.0, 32.5, 8.2, 1.5, 1.7, 1.7, 0x1c1917, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 30.2, 10.5], [-4, 4, 27, 34, 7, 17], (wg) => {
    wg.ellipsoid(0, 30.5, 10.5, 2.0, 1.6, 1.8, throatCol);
    wg.sweep([[0, 30.2, 10.8, 1.9, 1.3, 1.8], [0, 30.0, 14.8, 1.0, 1.0, 1.4]], streakDark);
    wg.box(0, 30, 11, 0, 31, 13, tongueCol);
  });

  const sparrowWingCfg = {
    cuts: [7, 11, 15, 19, 23],
    ridge: (u) => 20 - Math.round(3 * ((u - 7) / 16)),
    lead: (u) => 3 - Math.round(8 * ((u - 7) / 16)),
    chordAt: (u) => Math.max(4, Math.round(10 * (1 - ((u - 7) / 16) * 0.52))),
    camber: 2,
    minY: 11,
    maxY: 25,
    minZ: -17,
    maxZ: 7,
    sparMat: russetBack,
    cuffMat: russetBack,
    shadeFn(wx, wy, wz, foldIdx, dz) {
      if (foldIdx <= 1 && (dz === 3 || (foldIdx === 1 && dz === 6))) return whiteCheek(wx, wy, wz);
      if (foldIdx >= 2) return ((Math.abs(wx) + dz) % 3 === 0) ? russetBack(wx, wy, wz) : streakDark(wx, wy, wz);
      return russetBack(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldWorldWing(wBone, s, side, sparrowWingCfg);

    wBone('leg_' + side + '_upper', 'torso', [s * 3.5, 9, 1], [-8, 8, 4, 13, -3, 6], (wg) => {
      wg.sweep([[s * 3.5, 9, 1, 2.0, 2.4, 2.0], [s * 4, 4.8, 1.5, 1.7, 1.8, 1.7]], buffBelly);
    });
    wBone('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 4, 4.8, 1.5], [-9, 9, 0, 8, -4, 8], (wg) => {
      const lx = Math.round(s * 4);
      wg.sweep([[s * 4, 4.8, 1.5, 1.6, 1.6, 1.6], [s * 4, 1.6, 2, 1.6, 1.3, 1.8]], footAmber);
      for (const tx of [-2, 0, 2]) {
        wg.box(lx + tx, 0, 2, lx + tx, 1, 6, chestnutCap);
      }
      wg.box(lx, 0, 0, lx, 1, 2, chestnutCap);
    });
  }

  wBone('tail_0', 'torso', [0, 16, -8], [-7, 7, 12, 21, -17, -5], (wg) => {
    wg.sweep([[0, 16, -8, 3.8, 2.2, 2.6], [0, 17.5, -14, 4.4, 2.0, 2.8]], russetBack);
  });
  wBone('tail_1', 'tail_0', [0, 17, -14], [-8, 8, 14, 24, -24, -11], (wg) => {
    wg.ellipsoid(0, 17.2, -13.5, 2.8, 2.0, 2.4, russetBack);
    wg.vane([0, 17.5, -13], [-5, 20.5, -21.5], [5, 20.5, -21.5], streakDark, chestnutCap, 1.15);
  });

  return complete();
}

/* ============================================================================
 * 9. c10_amb_riverbend_white_goose (河湾大白鹅 - avian, 0.012m, 4-fold wings, D)
 * ========================================================================== */

function buildRiverbendWhiteGoose(id, ctx = {}) {
  const snowPlume = paint('feather', 0xf8fafc);
  const pearlShade = paint('feather', 0xe2e8f0);
  const creamDown = paint('feather', 0xfffbeb);
  const gooseOrange = paint('glaze', 0xf97316);
  const knobGold = paint('glaze', 0xfb923c);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_riverbend_white_goose;

  const gooseTorso = (x, y, z) => {
    if (y < 14) return creamDown(x, y, z);
    return ((Math.abs(x) + y + z) % 6 === 0) ? pearlShade(x, y, z) : snowPlume(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.012, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('torso', 'root', [0, 20, -2], [-14, 14, 10, 32, -20, 15], (wg) => {
    wg.ellipsoid(0, 20.5, -2, 10.6, 9.6, 15.2, gooseTorso);
    wg.ellipsoid(0, 22, 10, 8.6, 8.2, 6.0, snowPlume);
  });

  wBone('neck_0', 'torso', [0, 27, 11], [-8, 8, 23, 45, 7, 19], (wg) => {
    wg.sweep([[0, 27, 11, 5.4, 5.4, 5.2], [0, 41, 14, 4.2, 4.2, 4.2]], snowPlume);
  });
  wBone('neck_1', 'neck_0', [0, 41, 14], [-7, 7, 38, 56, 8, 19], (wg) => {
    wg.sweep([[0, 41, 14, 4.0, 4.0, 4.0], [0, 52, 12.5, 3.8, 3.8, 3.8]], snowPlume);
  });

  // Goose head with orange basal knob, broad upper bill, coral palate & closed throat wall
  wBone('head', 'neck_1', [0, 52, 12.5], [-8, 8, 49, 63, 7, 28], (wg) => {
    wg.ellipsoid(0, 55, 13.5, 4.8, 4.6, 5.4, snowPlume);
    wg.ellipsoid(0, 58, 18.2, 2.8, 2.8, 2.6, knobGold);
    wg.sweep([[0, 54.6, 18, 3.0, 2.0, 2.8], [0, 53.9, 24.6, 2.4, 1.4, 2.4]], gooseOrange);
    wg.box(-2, 53, 18, 2, 54, 23, palateCol);
    wg.box(-2, 52, 16, 2, 55, 17, throatCol);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 3.8, 56, 15.5, 1.4, 1.6, 1.6, 0x1e293b, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 53, 17], [-5, 5, 50, 56, 14, 27], (wg) => {
    wg.ellipsoid(0, 53.2, 17, 2.5, 1.8, 2.0, throatCol);
    wg.sweep([[0, 52.8, 17.2, 2.6, 1.5, 2.5], [0, 52.3, 23.8, 2.0, 1.2, 2.2]], gooseOrange);
    wg.box(-1, 53, 18, 1, 53, 22, tongueCol);
  });

  const gooseWingCfg = {
    cuts: [9, 15, 21, 27, 32],
    ridge: (u) => 24 + Math.round(2 * Math.sin(((u - 9) / 23) * Math.PI)),
    lead: (u) => 5 - Math.round(11 * ((u - 9) / 23)),
    chordAt: (u) => Math.max(5, Math.round(14 * (1 - ((u - 9) / 23) * 0.55))),
    camber: 3,
    minY: 14,
    maxY: 31,
    minZ: -22,
    maxZ: 9,
    sparMat: snowPlume,
    cuffMat: snowPlume,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (foldIdx >= 2 && dz >= chord - 3) return pearlShade(wx, wy, wz);
      return ((Math.abs(wx) + dz) % 7 === 0) ? pearlShade(wx, wy, wz) : snowPlume(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldWorldWing(wBone, s, side, gooseWingCfg);

    wBone('leg_' + side + '_upper', 'torso', [s * 4.5, 12, -1], [-10, 10, 5, 16, -6, 5], (wg) => {
      wg.sweep([[s * 4.5, 12, -1, 2.8, 3.2, 2.8], [s * 4.8, 6.5, 0, 2.1, 2.2, 2.1]], snowPlume);
    });
    wBone('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 4.8, 6.5, 0], [-11, 11, 0, 10, -4, 10], (wg) => {
      const lx = Math.round(s * 4.8);
      wg.sweep([[s * 4.8, 6.5, 0, 1.9, 1.9, 1.9], [s * 4.8, 1.6, 1, 2.0, 1.5, 2.2]], gooseOrange);
      wg.box(lx - 2, 0, 1, lx + 2, 1, 6, gooseOrange);
      for (const tx of [-3, 0, 3]) {
        wg.box(lx + tx, 0, 3, lx + tx, 1, 7, knobGold);
      }
      wg.box(lx, 0, -1, lx, 1, 1, gooseOrange);
    });
  }

  wBone('tail_0', 'torso', [0, 21, -15], [-8, 8, 17, 27, -24, -12], (wg) => {
    wg.sweep([[0, 21, -15, 5.2, 3.4, 3.0], [0, 24, -21, 4.6, 2.8, 2.8]], snowPlume);
  });
  wBone('tail_1', 'tail_0', [0, 24, -21], [-7, 7, 21, 30, -29, -18], (wg) => {
    wg.ellipsoid(0, 24, -21, 3.2, 2.2, 2.2, snowPlume);
    wg.vane([0, 24, -20.5], [-4.5, 27.5, -26.5], [4.5, 27.5, -26.5], snowPlume, pearlShade, 1.2);
  });

  return complete();
}

/* ============================================================================
 * 10. c10_amb_tundra_snowy_owl (冻原白雪鸮 - avian, 0.011m, 4-fold wings, D)
 * ========================================================================== */

function buildTundraSnowyOwl(id, ctx = {}) {
  const arcticWhite = paint('feather', 0xf8fafc);
  const frostGrey = paint('feather', 0xcbd5e1);
  const slateBar = paint('feather', 0x334155);
  const talonBlack = paint('scale', 0x0f172a);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_tundra_snowy_owl;

  const snowyPlumage = (x, y, z) => {
    if (z > 4 && y < 22) return arcticWhite(x, y, z);
    const waveBar = (y % 4 === 0) && ((Math.abs(x) + Math.abs(z)) % 3 === 0);
    if (waveBar) return slateBar(x, y, z);
    return ((x + y + z) % 5 === 0) ? frostGrey(x, y, z) : arcticWhite(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.011, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('torso', 'root', [0, 20, 0], [-14, 14, 8, 33, -13, 13], (wg) => {
    wg.ellipsoid(0, 20.5, 0, 10.4, 11.4, 10.2, snowyPlumage);
  });

  wBone('neck_0', 'torso', [0, 30, 2], [-10, 10, 26, 36, -6, 10], (wg) => {
    wg.sweep([[0, 30, 2, 7.8, 4.8, 7.4], [0, 34, 3, 7.4, 4.5, 7.0]], arcticWhite);
  });

  // Smooth rounded snowy owl head with hooked raptor maxilla, palate & closed throat wall
  wBone('head', 'neck_0', [0, 34, 3], [-12, 12, 31, 49, -7, 18], (wg) => {
    wg.ellipsoid(0, 39.5, 3.5, 8.8, 8.0, 8.4, (x, y, z) =>
      z < 2 && (y % 4 === 0) && ((x + z) & 1) === 0 ? slateBar(x, y, z) : arcticWhite(x, y, z)
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.6, 39.5, 9.2, 4.0, 4.0, 2.4, 0xffffff);
      sculptEye(wg, s * 3.6, 39.8, 11.0, 2.1, 2.2, 1.8, 0xf59e0b, 0x111827);
    }
    wg.sweep(
      [
        [0, 38.6, 11.0, 2.1, 1.8, 1.8],
        [0, 37.6, 13.8, 1.5, 1.6, 1.6],
        [0, 36.2, 14.8, 1.0, 1.4, 1.2],
      ],
      talonBlack
    );
    wg.box(-1, 37, 11, 1, 38, 13, palateCol);
    wg.box(-2, 36, 9, 2, 39, 10, throatCol);
  });

  wBone('jaw', 'head', [0, 36.6, 10.8], [-4, 4, 33, 40, 8, 17], (wg) => {
    wg.ellipsoid(0, 36.8, 10.8, 2.0, 1.6, 1.8, throatCol);
    wg.sweep([[0, 36.4, 11.0, 1.8, 1.4, 1.6], [0, 35.8, 13.5, 1.1, 1.2, 1.4]], talonBlack);
    wg.box(0, 37, 11, 0, 37, 13, tongueCol);
  });

  const snowyOwlWingCfg = {
    cuts: [9, 15, 21, 27, 33],
    ridge: (u) => 24 - Math.round(4 * ((u - 9) / 24)),
    lead: (u) => 4 - Math.round(9 * ((u - 9) / 24)),
    chordAt: (u) => Math.max(5, Math.round(13 * (1 - ((u - 9) / 24) * 0.48))),
    camber: 3,
    minY: 11,
    maxY: 29,
    minZ: -20,
    maxZ: 8,
    sparMat: arcticWhite,
    cuffMat: arcticWhite,
    shadeFn(wx, wy, wz, foldIdx, dz) {
      if (dz >= 3 && (dz % 3 === 0) && ((Math.abs(wx) + foldIdx) % 2 === 0)) return slateBar(wx, wy, wz);
      return snowyPlumage(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldWorldWing(wBone, s, side, snowyOwlWingCfg);

    wBone('leg_' + side + '_upper', 'torso', [s * 4.5, 10, 1], [-10, 10, 4, 14, -4, 7], (wg) => {
      wg.sweep([[s * 4.5, 10, 1, 3.2, 3.4, 3.2], [s * 5, 5, 1.5, 2.8, 2.6, 2.8]], arcticWhite);
    });
    wBone('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 5, 5, 1.5], [-11, 11, 0, 9, -4, 10], (wg) => {
      const lx = Math.round(s * 5);
      wg.sweep([[s * 5, 5, 1.5, 2.6, 2.4, 2.6], [s * 5, 1.6, 2, 2.8, 1.6, 3.0]], arcticWhite);
      for (const tx of [-2, 0, 2]) {
        wg.box(lx + tx, 0, 2, lx + tx, 1, 6, arcticWhite);
        wg.box(lx + tx, 0, 6, lx + tx, 1, 7, talonBlack);
      }
      wg.box(lx, 0, -1, lx, 1, 1, talonBlack);
    });
  }

  wBone('tail_0', 'torso', [0, 13, -9], [-9, 9, 8, 17, -18, -6], (wg) => {
    wg.sweep([[0, 13, -9, 5.2, 2.4, 2.8], [0, 10.5, -15, 6.0, 2.1, 3.0]], snowyPlumage);
  });
  wBone('tail_1', 'tail_0', [0, 10.5, -15], [-10, 10, 5, 14, -24, -12], (wg) => {
    wg.ellipsoid(0, 10.5, -15, 3.2, 1.8, 2.0, arcticWhite);
    wg.vane([0, 11, -14.5], [-7, 7.5, -21.5], [7, 7.5, -21.5], arcticWhite, slateBar, 1.25);
  });

  return complete();
}

/* ============================================================================
 * 11. c10_amb_snowfield_ptarmigan (雪地白雷鸟 - avian, 0.009m, 4-fold wings, D)
 * ========================================================================== */

function buildSnowfieldPtarmigan(id, ctx = {}) {
  const winterWhite = paint('feather', 0xffffff);
  const snowShade = paint('feather', 0xe2e8f0);
  const scarletComb = paint('glaze', 0xdc2626);
  const jetRectrix = paint('feather', 0x0f172a);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_snowfield_ptarmigan;

  const ptarmiganTorso = (x, y, z) =>
    ((Math.abs(x) + y + z) % 5 === 0 && y < 22) ? snowShade(x, y, z) : winterWhite(x, y, z);

  const { wBone, complete } = createWorldRig(id, 0.009, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('torso', 'root', [0, 17, 0], [-13, 13, 7, 28, -15, 13], (wg) => {
    wg.ellipsoid(0, 17.5, -1, 9.6, 9.0, 12.2, ptarmiganTorso);
  });

  wBone('neck_0', 'torso', [0, 23, 8], [-8, 8, 19, 31, 4, 15], (wg) => {
    wg.sweep([[0, 23, 8, 6.0, 5.2, 5.2], [0, 28, 10.5, 5.2, 4.8, 4.8]], winterWhite);
  });

  // Ptarmigan head with scarlet combs, upper grouse beak, coral palate & closed throat wall
  wBone('head', 'neck_0', [0, 28, 10.5], [-9, 9, 25, 39, 5, 24], (wg) => {
    wg.ellipsoid(0, 31.5, 12, 5.6, 5.4, 5.8, winterWhite);
    for (const s of [-1, 1]) {
      wg.sweep([[s * 3.6, 35, 10.5, 1.4, 1.8, 1.6], [s * 3.8, 35.5, 15, 1.4, 1.8, 1.6]], scarletComb);
      wg.line([[s * 4.4, 31.5, 12], [s * 2.5, 31, 17]], jetRectrix, 1.1);
      sculptEye(wg, s * 4.5, 32, 13.5, 1.4, 1.6, 1.6, 0x1e293b, 0xffffff);
    }
    wg.sweep([[0, 31.4, 17.0, 2.0, 1.6, 1.8], [0, 30.6, 21.0, 1.1, 1.1, 1.5]], jetRectrix);
    wg.box(-1, 30, 17, 1, 31, 19, palateCol);
    wg.box(-2, 29, 15, 2, 32, 16, throatCol);
  });

  wBone('jaw', 'head', [0, 29.8, 16.5], [-4, 4, 27, 33, 13, 23], (wg) => {
    wg.ellipsoid(0, 29.8, 16.5, 2.0, 1.6, 1.8, throatCol);
    wg.sweep([[0, 29.5, 16.8, 1.8, 1.3, 1.7], [0, 29.4, 20.3, 1.0, 1.0, 1.4]], jetRectrix);
    wg.box(0, 30, 17, 0, 30, 19, tongueCol);
  });

  const ptarmiganWingCfg = {
    cuts: [8, 13, 18, 23, 28],
    ridge: (u) => 20 - Math.round(3 * ((u - 8) / 20)),
    lead: (u) => 4 - Math.round(9 * ((u - 8) / 20)),
    chordAt: (u) => Math.max(4, Math.round(11 * (1 - ((u - 8) / 20) * 0.5))),
    camber: 2,
    minY: 11,
    maxY: 25,
    minZ: -18,
    maxZ: 8,
    sparMat: winterWhite,
    cuffMat: winterWhite,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (foldIdx >= 2 && (dz === 1 || dz >= chord - 1)) return snowShade(wx, wy, wz);
      return ((Math.abs(wx) + dz) % 6 === 0) ? snowShade(wx, wy, wz) : winterWhite(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldWorldWing(wBone, s, side, ptarmiganWingCfg);

    wBone('leg_' + side + '_upper', 'torso', [s * 4, 10, 0], [-9, 9, 4, 13, -4, 5], (wg) => {
      wg.sweep([[s * 4, 10, 0, 2.6, 2.8, 2.6], [s * 4.5, 5, 0.5, 2.4, 2.4, 2.4]], winterWhite);
    });
    wBone('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 4.5, 5, 0.5], [-10, 10, 0, 8, -4, 9], (wg) => {
      const lx = Math.round(s * 4.5);
      wg.sweep([[s * 4.5, 5, 0.5, 2.3, 2.2, 2.3], [s * 4.5, 1.6, 1.5, 2.8, 1.5, 3.4]], snowShade);
      wg.box(lx - 2, 0, -1, lx + 2, 1, 5, snowShade);
      for (const tx of [-2, 0, 2]) {
        wg.box(lx + tx, 0, 5, lx + tx, 1, 6, jetRectrix);
      }
    });
  }

  wBone('tail_0', 'torso', [0, 16, -12], [-8, 8, 12, 20, -21, -9], (wg) => {
    wg.sweep([[0, 16, -12, 4.6, 2.4, 2.8], [0, 15, -18, 5.4, 2.0, 2.8]], (x, y, z) =>
      Math.abs(x) > 2.5 ? jetRectrix(x, y, z) : winterWhite(x, y, z)
    );
  });
  wBone('tail_1', 'tail_0', [0, 15, -18], [-9, 9, 11, 19, -27, -15], (wg) => {
    wg.ellipsoid(0, 15, -18, 3.0, 1.8, 2.0, winterWhite);
    wg.vane([0, 15, -17.5], [-6, 14, -24.5], [6, 14, -24.5], jetRectrix, snowShade, 1.2);
  });

  return complete();
}

/* ============================================================================
 * 12. `c10_amb_cliff_grey_rockdove` (山崖灰岩鸽 — `avian`, `0.0085m`, 15 nodes)
 * Wild crag rock dove: slate-blue-grey plumage, iridescent emerald-green &
 * amethyst-purple neck collar, pale grey wings crossed by two bold black bars,
 * white fleshy bill cere, ruby-orange eyes & coral-red feet!
 * ========================================================================== */

function buildCliffGreyRockdove(id, ctx = {}) {
  const slateDove = paint('feather', 0x64748b);
  const paleWing = paint('feather', 0x94a3b8);
  const wingBlackBar = paint('feather', 0x0f172a);
  const emeraldSheen = paint('glaze', 0x10b981);
  const purpleSheen = paint('glaze', 0x9333ea);
  const whiteRump = paint('feather', 0xf8fafc);
  const coralFoot = paint('scale', 0xe11d48);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_cliff_grey_rockdove;

  const doveTorso = (x, y, z) => {
    if (z < -6 && y > 18) return whiteRump(x, y, z);
    return slateDove(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0085, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('torso', 'root', [0, 18, 0], [-12, 12, 8, 28, -14, 13], (wg) => {
    wg.ellipsoid(0, 18, 0, 8.8, 8.6, 11.4, doveTorso);
  });

  wBone('neck_0', 'torso', [0, 25, 7], [-8, 8, 20, 33, 2, 13], (wg) => {
    wg.sweep(
      [[0, 25, 7, 6.0, 5.0, 5.2], [0, 30.5, 9.5, 5.0, 4.6, 4.8]],
      (x, y, z) => (y > 27.5 ? purpleSheen(x, y, z) : emeraldSheen(x, y, z))
    );
  });

  wBone('head', 'neck_0', [0, 30.5, 9.5], [-8, 8, 28, 41, 5, 22], (wg) => {
    wg.ellipsoid(0, 34, 11, 5.2, 5.0, 5.6, slateDove);
    wg.ellipsoid(0, 34.4, 16.2, 1.8, 1.4, 1.5, whiteRump);
    wg.sweep([[0, 33.8, 16, 1.8, 1.3, 1.8], [0, 33.2, 20.2, 1.0, 1.0, 1.5]], wingBlackBar);
    wg.box(-1, 33, 16, 1, 33, 19, palateCol);
    wg.box(-2, 32, 14, 2, 34, 15, throatCol);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.1, 34.8, 12.8, 1.4, 1.6, 1.6, 0xea580c, 0xfef08a);
    }
  });

  wBone('jaw', 'head', [0, 32.5, 15], [-4, 4, 29, 36, 12, 22], (wg) => {
    wg.ellipsoid(0, 32.8, 15, 2.0, 1.6, 1.8, throatCol);
    wg.sweep([[0, 32.6, 15.2, 1.9, 1.3, 1.9], [0, 32.2, 19.8, 1.0, 1.0, 1.5]], wingBlackBar);
    wg.box(0, 33, 16, 0, 33, 18, tongueCol);
  });

  const rockdoveWingCfg = {
    cuts: [7, 12, 17, 22, 27],
    ridge: (u) => 21 - Math.round(3 * ((u - 7) / 20)),
    lead: (u) => 4 - Math.round(9 * ((u - 7) / 20)),
    chordAt: (u) => Math.max(4, Math.round(12 * (1 - ((u - 7) / 20) * 0.56))),
    camber: 2,
    minY: 12,
    maxY: 26,
    minZ: -17,
    maxZ: 8,
    sparMat: paleWing,
    cuffMat: paleWing,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (foldIdx <= 2 && (dz === 3 || dz === 4 || dz === 7 || dz === 8)) return wingBlackBar(wx, wy, wz);
      if (foldIdx === 3 || dz >= chord - 1) return wingBlackBar(wx, wy, wz);
      return paleWing(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldWorldWing(wBone, s, side, rockdoveWingCfg);

    wBone('leg_' + side + '_upper', 'torso', [s * 3.8, 10, 1], [-8, 8, 4, 13, -3, 6], (wg) => {
      wg.sweep([[s * 3.8, 10, 1, 2.1, 2.5, 2.1], [s * 4.2, 5, 1.5, 1.7, 1.8, 1.7]], slateDove);
    });
    wBone('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 4.2, 5, 1.5], [-9, 9, 0, 8, -4, 8], (wg) => {
      const lx = Math.round(s * 4.2);
      wg.sweep([[s * 4.2, 5, 1.5, 1.6, 1.6, 1.6], [s * 4.2, 1.8, 2, 1.6, 1.3, 1.8]], coralFoot);
      for (const tx of [-2, 0, 2]) {
        wg.box(lx + tx, 0, 2, lx + tx, 1, 6, coralFoot);
      }
      wg.box(lx, 0, 0, lx, 1, 2, coralFoot);
    });
  }

  wBone('tail_0', 'torso', [0, 16, -11], [-8, 8, 12, 20, -20, -8], (wg) => {
    wg.sweep([[0, 16, -11, 4.4, 2.2, 2.8], [0, 14.5, -17.5, 5.2, 2.0, 2.8]], slateDove);
  });
  wBone('tail_1', 'tail_0', [0, 14.5, -17.5], [-9, 9, 10, 18, -28, -14], (wg) => {
    wg.ellipsoid(0, 14.5, -17.5, 3.0, 1.8, 2.0, slateDove);
    wg.vane([0, 14.5, -17], [-6, 13, -25.5], [6, 13, -25.5], slateDove, wingBlackBar, 1.2);
  });

  return complete();
}

/* ============================================================================
 * 13. c10_amb_nightwood_longear_bat (夜林棕长耳蝠 - avian, 0.006m, 4-fold wings, D)
 * ========================================================================== */

function buildNightwoodLongearBat(id, ctx = {}) {
  const umberFur = paint('fur', 0x5c341d);
  const buffChest = paint('fur', 0xd6b899);
  const darkPatagium = paint('silk', 0x291811);
  const wingRib = paint('scale', 0x45220f);
  const earRose = paint('glaze', 0xe899a2);
  const palateCol = 0xd66876;
  const throatCol = 0x782834;
  const tongueCol = 0xf08a96;
  const spec = W04_PART2_MOTION_SPECS.c10_amb_nightwood_longear_bat;

  const { wBone, complete } = createWorldRig(id, 0.006, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
  });

  wBone('torso', 'root', [0, 16, 0], [-10, 10, 8, 24, -10, 10], (wg) => {
    wg.ellipsoid(0, 16, 0, 6.4, 7.2, 6.8, (x, y, z) =>
      z > 1.5 ? buffChest(x, y, z) : umberFur(x, y, z)
    );
  });

  wBone('neck_0', 'torso', [0, 22, 2], [-7, 7, 18, 27, -4, 8], (wg) => {
    wg.sweep([[0, 22, 2, 5.0, 3.8, 4.8], [0, 25, 3.5, 4.6, 3.6, 4.5]], umberFur);
  });

  wBone('head', 'neck_0', [0, 25, 3.5], [-14, 14, 22, 44, -5, 14], (wg) => {
    wg.ellipsoid(0, 27.5, 4.5, 5.2, 4.8, 5.2, umberFur);
    wg.ellipsoid(0, 27.2, 9.6, 1.8, 2.0, 1.6, earRose);
    // Recessed rose palate, tiny ivory chiropteran canines & closed throat wall
    wg.box(-1, 25, 8, 1, 26, 10, palateCol);
    wg.set(-1, 25, 10, 0xfef9c3);
    wg.set(1, 25, 10, 0xfef9c3);
    wg.box(-2, 24, 6, 2, 27, 7, throatCol);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 3.6, 28, 7.8, 1.4, 1.6, 1.6, 0x09090b, 0xfef08a);
      wg.sweep(
        [
          [s * 3.5, 30, 4, 2.2, 2.2, 1.8],
          [s * 7.5, 36.5, 3.2, 2.6, 3.2, 1.4],
          [s * 9.5, 42, 2.5, 1.6, 2.2, 1.2],
        ],
        (x, y, z) => ((y & 1) === 0 ? earRose(x, y, z) : umberFur(x, y, z))
      );
    }
  });

  wBone('jaw', 'head', [0, 24.8, 7], [-4, 4, 21, 28, 4, 13], (wg) => {
    wg.ellipsoid(0, 25.0, 7, 2.2, 1.7, 1.8, throatCol);
    wg.sweep([[0, 24.6, 7.2, 2.3, 1.5, 2.0], [0, 24.0, 10.6, 1.5, 1.2, 1.5]], buffChest);
    wg.box(-1, 25, 8, 1, 25, 10, tongueCol);
  });

  const batWingCfg = {
    cuts: [5, 11, 18, 25, 31],
    ridge: (u) => 19 + Math.round(5 * Math.sin(((u - 5) / 26) * Math.PI * 0.82)),
    lead: (u) => 4 - Math.round(4 * Math.pow((u - 5) / 26, 1.3)),
    chordAt: (u, foldIdx) => Math.max(4, Math.round(11 - ((u - 5) / 26) * 5 - (foldIdx === 3 ? 1 : 0))),
    camber: 3,
    minY: 11,
    maxY: 28,
    minZ: -12,
    maxZ: 8,
    sparMat: wingRib,
    cuffMat: umberFur,
    shadeFn(wx, wy, wz, foldIdx, dz, chord, u) {
      if (dz <= 1 || dz === chord || (foldIdx >= 2 && (u === 18 || u === 24))) return wingRib(wx, wy, wz);
      return darkPatagium(wx, wy, wz);
    },
    extraFn(wg, foldIdx, uStart) {
      if (foldIdx === 2) {
        const sx = (uStart === 18 ? 1 : 1) * uStart;
        void sx;
      }
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldWorldWing(wBone, s, side, {
      ...batWingCfg,
      extraFn(wg, foldIdx, uStart) {
        if (foldIdx === 2) {
          wg.ellipsoid(s * uStart, 24.8, 4.5, 1.3, 1.6, 1.3, buffChest);
        }
      },
    });

    wBone('leg_' + side + '_upper', 'torso', [s * 3.5, 10, -1], [-8, 8, 4, 13, -5, 4], (wg) => {
      wg.sweep([[s * 3.5, 10, -1, 1.9, 2.4, 1.9], [s * 4.2, 5, -0.5, 1.6, 1.8, 1.6]], umberFur);
    });
    wBone('leg_' + side + '_lower', 'leg_' + side + '_upper', [s * 4.2, 5, -0.5], [-9, 9, 0, 8, -5, 6], (wg) => {
      const lx = Math.round(s * 4.5);
      wg.sweep([[s * 4.2, 5, -0.5, 1.5, 1.5, 1.5], [s * 4.5, 1.8, 0.5, 1.5, 1.3, 1.7]], wingRib);
      for (const tx of [-1, 0, 1]) {
        wg.box(lx + tx, 0, 1, lx + tx, 1, 4, buffChest);
      }
    });
  }

  wBone('tail_0', 'torso', [0, 11, -5], [-6, 6, 7, 15, -13, -2], (wg) => {
    wg.vane([0, 12, -5], [-4.5, 9, -10.5], [4.5, 9, -10.5], darkPatagium, wingRib, 1.15);
  });
  wBone('tail_1', 'tail_0', [0, 9, -10.5], [-5, 5, 5, 13, -18, -8], (wg) => {
    wg.ellipsoid(0, 9, -10.5, 2.2, 1.6, 1.8, wingRib);
    wg.sweep([[0, 9, -10.5, 2.2, 1.5, 1.8], [0, 7.5, -15, 1.3, 1.3, 1.6]], darkPatagium);
  });

  return complete();
}

/* ============================================================================
 * 14. `c10_amb_nightwood_fireflies` (林夜萤火虫群 — `avian`, `0.0058m`, 17 nodes)
 * Hero bioluminescent nocturnal firefly beetle (`avian` flight rig): vermilion-crimson
 * & golden-edged pronotum hood shield, faceted dark compound eyes & segmented antennae,
 * parted obsidian-bronze elytra wing-covers raised above unfurled amber-veined
 * hind flight-wings, 6 jointed insect legs & glowing chartreuse-gold lantern abdomen!
 * ========================================================================== */

function buildNightwoodFirefly(id, ctx) {
  const chitinBlack = paint('scale', 0x18181b);
  const bronzeElytra = paint('metal', 0x3f2e21);
  const pronotumRed = paint('glaze', 0xe11d48);
  const pronotumGold = paint('glaze', 0xfbbf24);
  const wingAmber = paint('glaze', 0xfde68a);
  const lanternLime = paint('glaze', 0xa3e635);
  const lanternCore = paint('glaze', 0xfef08a);

  const { wBone, complete } = createWorldRig(id, 0.0058, 'avian', ctx, {
    solve(n, t, clip) {
      if (n.name.startsWith('midleg_')) {
        const stride = clip === 'run' ? 0.5 : clip === 'walk' ? 0.3 : 0.08;
        n.rotation.z += n.side * stride * Math.sin(t * 7 + n.phase);
      } else if (n.name === 'tail_1') {
        n.rotation.x += 0.14 * Math.sin(t * (clip === 'fly' ? 8 : 3.5));
      }
    },
  });

  // Obsidian metathorax + raised parted ribbed elytra wing-shells (`torso`, reaching y = 33!)
  wBone('torso', 'root', [0, 15, 0], [-14, 14, 8, 35, -12, 11], (wg) => {
    wg.ellipsoid(0, 15, 0, 6.8, 5.8, 8.8, chitinBlack);
    for (const s of [-1, 1]) {
      // Raised parted beetle elytra shells revealing flight wings underneath!
      wg.vane(
        [s * 2.5, 19, 6],
        [s * 11.5, 33, -7],
        [s * 4.5, 22, -9],
        bronzeElytra,
        pronotumGold,
        1.25
      );
    }
  });

  // Vermilion-crimson & gold-rimmed pronotum hood shield (`neck_0`)
  wBone('neck_0', 'torso', [0, 17, 7], [-9, 9, 12, 24, 4, 15], (wg) => {
    wg.ellipsoid(0, 18, 9.5, 7.0, 3.8, 5.0, (x, y, z) =>
      Math.abs(x) > 5 || z > 12.5 ? pronotumGold(x, y, z) : pronotumRed(x, y, z)
    );
  });

  // Firefly head with big compound eyes & sweeping segmented antennae (`head`)
  wBone('head', 'neck_0', [0, 16.5, 13], [-10, 10, 12, 31, 10, 26], (wg) => {
    wg.ellipsoid(0, 16.5, 15, 4.6, 4.0, 4.4, chitinBlack);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 3.8, 17, 16.5, 2.0, 2.2, 2.2, 0x09090b, 0xa3e635);
      // Segmented arched beetle antennae!
      wg.sweep(
        [
          [s * 2.2, 18.5, 17.5, 1.4, 1.4, 1.4],
          [s * 5.5, 24.5, 21.5, 1.3, 1.3, 1.3],
          [s * 8.0, 29, 23.5, 1.2, 1.2, 1.2],
        ],
        chitinBlack
      );
    }
  });

  wBone('jaw', 'head', [0, 14, 17], [-4, 4, 11, 17, 14, 22], (wg) => {
    wg.sweep([[0, 14.2, 17, 2.2, 1.4, 1.8], [0, 13.8, 20, 1.6, 1.2, 1.6]], pronotumRed);
  });

  // Unfurled amber-veined translucent hind flight-wings & 6 jointed chitinous legs!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`wing_${side}_inner`, 'torso', [s * 6, 17, 1], [-20, 20, 12, 25, -10, 7], (wg) => {
      wg.ellipsoid(s * 6, 17, 1, 2.0, 2.0, 2.2, bronzeElytra);
      wg.vane([s * 6, 18, 3], [s * 17, 21, -2], [s * 6, 15, -7], wingAmber, bronzeElytra, 1.1);
    });
    wBone(`wing_${side}_outer`, `wing_${side}_inner`, [s * 17, 21, -2], [-29, 29, 14, 27, -14, 4], (wg) => {
      wg.ellipsoid(s * 17, 21, -2, 1.8, 1.8, 1.9, bronzeElytra);
      wg.vane([s * 17, 21.5, 0], [s * 26, 24, -8], [s * 15, 17, -11], wingAmber, lanternCore, 1.05);
    });

    // Middle insect leg pair (`midleg_L/R`)
    wBone(`midleg_${side}`, 'torso', [s * 6, 12, 0], [-15, 15, 0, 15, -5, 5], (wg) => {
      wg.sweep([[s * 6, 12, 0, 1.7, 1.7, 1.7], [s * 10.5, 7, 0, 1.5, 1.5, 1.5], [s * 11.5, 1.2, 0.5, 1.5, 1.3, 1.6]], chitinBlack);
    });

    // Primary articulated insect leg chain (`leg_L/R_upper -> leg_L/R_lower`)
    wBone(`leg_${side}_upper`, 'torso', [s * 5.5, 12, 5], [-14, 14, 5, 15, 1, 11], (wg) => {
      wg.sweep([[s * 5.5, 12, 5, 1.8, 1.8, 1.8], [s * 9.5, 7, 7, 1.6, 1.6, 1.6]], chitinBlack);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 9.5, 7, 7], [-15, 15, 0, 10, 3, 14], (wg) => {
      wg.sweep([[s * 9.5, 7, 7, 1.6, 1.6, 1.6], [s * 10.5, 1.2, 10, 1.6, 1.3, 1.8]], chitinBlack);
    });
  }

  // Segmented firefly abdomen culminating in glowing yellow-green bioluminescent lantern (`tail_0..1`)
  wBone('tail_0', 'torso', [0, 14, -7], [-8, 8, 8, 20, -17, -4], (wg) => {
    wg.sweep([[0, 14, -7, 6.0, 4.8, 3.6], [0, 13, -13.5, 5.8, 4.6, 3.8]], (x, y, z) =>
      z < -11 ? lanternLime(x, y, z) : chitinBlack(x, y, z)
    );
  });
  wBone('tail_1', 'tail_0', [0, 13, -13.5], [-8, 8, 7, 19, -24, -10], (wg) => {
    wg.sweep(
      [[0, 13, -13.5, 5.6, 4.5, 3.6], [0, 12.5, -19.5, 4.4, 3.8, 3.8]],
      (x, y, z) => (y < 12.5 || z < -17 ? lanternCore(x, y, z) : lanternLime(x, y, z))
    );
  });

  return complete();
}

/* ============================================================================
 * 15. `c10_amb_blossom_butterflies` (花丛彩蝶群 — `avian`, `0.0058m`, 15 nodes)
 * Hero meadow swallowtail butterfly (`avian` flutter rig): velvety gold-and-charcoal
 * thorax, curled nectar proboscis & tall clubbed antennae, grand two-stage sapphire,
 * sunburst-orange & lemon-gold wings framed by jet-black veins, ruby eyespots &
 * graceful hindwing swallowtail streamers!
 * ========================================================================== */

function buildBlossomButterfly(id, ctx) {
  const velvetBlack = paint('feather', 0x18181b);
  const swallowGold = paint('glaze', 0xfacc15);
  const nectarOrange = paint('glaze', 0xf97316);
  const azureWing = paint('glaze', 0x0284c7);
  const skyCell = paint('glaze', 0x38bdf8);
  const rubySpot = paint('glaze', 0xe11d48);
  const creamDust = paint('feather', 0xfef9c3);

  const forewingShader = (x, y, z) => {
    const ax = Math.abs(x);
    if ((ax + Math.abs(z)) % 6 === 0) return velvetBlack(x, y, z);
    if (z > 2) return ax > 18 ? nectarOrange(x, y, z) : swallowGold(x, y, z);
    return ax > 16 ? skyCell(x, y, z) : azureWing(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0058, 'avian', ctx, {
    solve(n, t, clip) {
      if (n.name.startsWith('wing_')) {
        const outer = n.name.endsWith('outer');
        const rate = clip === 'fly' || clip === 'run' ? 6.5 : 2.6;
        const amp = clip === 'fly' ? 0.52 : clip === 'idle' ? 0.18 : 0.34;
        n.rotation.z = n.side * amp * Math.sin(t * rate - (outer ? 0.45 : 0));
      }
    },
  });

  wBone('torso', 'root', [0, 14, 0], [-8, 8, 8, 21, -10, 10], (wg) => {
    wg.ellipsoid(0, 14.5, 0, 4.8, 5.0, 7.6, (x, y, z) =>
      ((y + z) % 3 === 0) ? swallowGold(x, y, z) : velvetBlack(x, y, z)
    );
  });

  wBone('neck_0', 'torso', [0, 16, 6], [-6, 6, 12, 21, 3, 12], (wg) => {
    wg.ellipsoid(0, 16, 7.5, 4.4, 4.0, 3.6, creamDust);
  });

  // Butterfly head with compound eyes & tall club-tipped antennae rising to y = 37 (`head`)
  wBone('head', 'neck_0', [0, 16.5, 10], [-10, 10, 12, 39, 7, 23], (wg) => {
    wg.ellipsoid(0, 17, 12, 4.0, 3.8, 4.0, velvetBlack);
    for (const s of [-1, 1]) {
      // High-contrast golden-amber cornea with dark pupil & bright specular highlight against velvet-black head
      wg.ellipsoid(s * 3.2, 17.5, 13.5, 2.0, 2.1, 2.1, (x, y, z) => {
        if (y >= 18.1 && z >= 14.2) return 0xffffff;
        if (y >= 17.0 && y <= 18.2 && Math.abs(x - s * 3.4) < 0.9 && z >= 14.0) return 0x111827;
        if (y <= 16.5) return 0xd97706;
        return 0xfef08a;
      });
      wg.sweep(
        [
          [s * 1.8, 19.5, 13.5, 1.3, 1.3, 1.3],
          [s * 5.0, 28, 17.5, 1.2, 1.2, 1.2],
          [s * 7.2, 35.5, 20, 1.8, 2.0, 1.8],
        ],
        (x, y, z) => (y > 33 ? nectarOrange(x, y, z) : velvetBlack(x, y, z))
      );
    }
  });

  // Slender curled nectar-sipping proboscis (`jaw`)
  wBone('jaw', 'head', [0, 14.5, 14], [-3, 3, 9, 16, 12, 20], (wg) => {
    wg.sweep([[0, 14.8, 14, 1.0, 1.0, 1.1], [0, 12.2, 17.2, 0.85, 0.85, 0.9], [0, 10.6, 15.8, 0.7, 0.7, 0.7]], velvetBlack);
  });

  // Grand two-stage swallowtail forewings & hindwings with ruby eyespots & streamers!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`wing_${side}_inner`, 'torso', [s * 4.5, 16, 1], [-22, 22, 11, 28, -17, 15], (wg) => {
      wg.ellipsoid(s * 4.5, 16, 1, 2.0, 2.0, 2.4, velvetBlack);
      // Upper forewing base + lower hindwing with ruby eyespot & swallowtail streamer!
      wg.vane([s * 4.5, 16.5, 8], [s * 18, 24, 11], [s * 16, 19, -4], forewingShader, velvetBlack, 1.15);
      wg.vane([s * 4.5, 15.5, -1], [s * 16, 18, -5], [s * 9, 13, -15], azureWing, velvetBlack, 1.15);
      wg.ellipsoid(s * 8, 14, -12, 2.2, 1.5, 2.2, rubySpot);
      wg.sweep([[s * 9, 13, -14, 1.6, 1.4, 1.8], [s * 11, 11.5, -21, 1.2, 1.2, 1.8]], velvetBlack);
    });
    wBone(`wing_${side}_outer`, `wing_${side}_inner`, [s * 18, 24, 5], [-34, 34, 17, 36, -10, 19], (wg) => {
      wg.ellipsoid(s * 18, 24, 5, 1.9, 1.9, 2.2, velvetBlack);
      wg.vane([s * 18, 24, 11], [s * 31, 33, 15], [s * 24, 21, -7], forewingShader, velvetBlack, 1.1);
      wg.ellipsoid(s * 24, 26, 5, 2.4, 1.5, 2.4, creamDust);
    });

    // Delicate jointed butterfly tarsi perched down to y = 0
    wBone(`leg_${side}_upper`, 'torso', [s * 3.5, 11, 2], [-9, 9, 5, 14, -2, 7], (wg) => {
      wg.sweep([[s * 3.5, 11, 2, 1.7, 1.8, 1.7], [s * 5.5, 6, 3, 1.5, 1.5, 1.5]], velvetBlack);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 5.5, 6, 3], [-10, 10, 0, 9, 0, 9], (wg) => {
      wg.sweep([[s * 5.5, 6, 3, 1.5, 1.5, 1.5], [s * 6, 1.2, 4.5, 1.5, 1.3, 1.7]], velvetBlack);
    });
  }

  // Gold-and-black banded butterfly abdomen (`tail_0 -> tail_1`)
  wBone('tail_0', 'torso', [0, 13.5, -6.5], [-5, 5, 9, 18, -15, -4], (wg) => {
    wg.sweep([[0, 13.5, -6.5, 3.4, 3.2, 3.0], [0, 12.5, -12.5, 3.0, 2.8, 2.8]], (x, y, z) =>
      (z & 1) === 0 ? swallowGold(x, y, z) : velvetBlack(x, y, z)
    );
  });
  wBone('tail_1', 'tail_0', [0, 12.5, -12.5], [-5, 5, 8, 16, -21, -10], (wg) => {
    wg.sweep([[0, 12.5, -12.5, 2.8, 2.6, 2.6], [0, 11.8, -17.5, 1.9, 1.9, 2.2]], swallowGold);
  });

  return complete();
}

/* ============================================================================
 * 16. `c10_amb_beach_sand_crabs` (海滩沙蟹群 — `arachnid`, `0.006m`, 25 nodes)
 * Agile tideline horned ghost sand crab (`arachnid` 25-node rig): golden-sand
 * & apricot-speckled box carapace, towering vertical periscope eyestalks crowned
 * with sandy horn stylets (`eye_L/R`, reaching y = 32!), twin sand-sifting claws
 * (`arm_*`) & 4 pairs of swift-running beach legs (`leg_L1..4_*`, `leg_R1..4_*`)!
 * ========================================================================== */

function buildBeachSandCrab(id, ctx) {
  const fineSand = paint('scale', 0xfde68a);
  const duneTan = paint('scale', 0xd97706);
  const coralSpeck = paint('glaze', 0xf97316);
  const shellIvory = paint('glaze', 0xfefce8);
  const dactylBrown = paint('scale', 0x78350f);

  const sandCarapace = (x, y, z) => {
    if (y < 9) return shellIvory(x, y, z);
    const speck = ((x * 7 + z * 11 + y * 3) % 9) === 0;
    if (speck) return coralSpeck(x, y, z);
    if (Math.abs(Math.abs(x) - 4) <= 1 && Math.abs(z) < 6 && y > 13) return duneTan(x, y, z);
    return fineSand(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.006, 'arachnid', ctx, {
    solve(n, t, clip) {
      const rate = clip === 'run' ? 13 : 8;
      if (n.name.startsWith('leg_') && (clip === 'walk' || clip === 'run' || clip === 'scuttle')) {
        const idx = Number(n.name.charAt(5)) || 1;
        const alt = (idx & 1) === 0 ? Math.PI : 0;
        n.rotation.z += n.side * 0.26 * Math.sin(t * rate + alt);
      } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
        n.rotation.y += n.side * (clip === 'attack' ? 0.52 : 0.1 * Math.sin(t * 3.5));
      } else if (n.name.startsWith('eye_')) {
        n.rotation.z += n.side * 0.07 * Math.sin(t * 3);
      }
    },
  });

  // Rear sandy box-carapace & tucked pleon (`pelvis`)
  wBone('pelvis', 'root', [0, 11, -5], [-13, 13, 6, 18, -13, 2], (wg) => {
    wg.ellipsoid(0, 11.5, -5, 10.2, 5.0, 6.6, sandCarapace);
    wg.ellipsoid(0, 11.5, -1, 9.8, 4.8, 3.0, sandCarapace);
  });

  // Front square ghost-crab cephalothorax (`torso`)
  wBone('torso', 'pelvis', [0, 11.5, -1], [-14, 14, 6, 19, -4, 11], (wg) => {
    wg.box(-9, 9, -2, 9, 15, 8, sandCarapace);
    wg.ellipsoid(0, 12, 3, 10.6, 5.2, 7.2, sandCarapace);
  });

  // Extra-tall horned ghost-crab periscope eyestalks (`eye_L`, `eye_R`, rising to y = 32!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`eye_${side}`, 'torso', [s * 4, 15, 7], [-9, 9, 12, 34, 4, 12], (wg) => {
      wg.sweep([[s * 4, 15, 7, 1.8, 1.8, 1.8], [s * 4.5, 25, 8, 1.7, 1.7, 1.7]], shellIvory);
      // High-contrast stalked cornea with crisp sclera/iris highlight against dark pupil & sandy stalk
      wg.ellipsoid(s * 4.5, 26.5, 8.2, 2.3, 2.9, 2.3, (x, y, z) => {
        if (y >= 27.3 && z >= 9.0) return 0xffffff;
        if (y >= 26.0 && y <= 27.4 && Math.abs(x - s * 4.6) <= 1.0 && z >= 8.8) return 0x09090b;
        if (z >= 8.6 && y >= 25.4) return 0xbae6fd;
        return 0x1e293b;
      });
      // Characteristic terminal horn stylet above the compound eye!
      wg.sweep([[s * 4.5, 28.5, 8, 1.5, 1.6, 1.5], [s * 5.2, 32, 8, 1.1, 1.5, 1.1]], coralSpeck);
    });
  }

  // Agile sand-sifting chelipeds (`arm_L_upper/lower`, `arm_R_upper/lower`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const isMajor = s < 0;
    wBone(`arm_${side}_upper`, 'torso', [s * 7, 10, 7], [-16, 16, 6, 15, 4, 15], (wg) => {
      wg.sweep([[s * 7, 10, 7, 2.2, 2.2, 2.2], [s * 10.5, 9, 12.5, 2.4, 2.2, 2.4]], fineSand);
    });
    wBone(`arm_${side}_lower`, `arm_${side}_upper`, [s * 10, 9, 12], [-17, 17, 4, 14, 9, 23], (wg) => {
      wg.sweep([[s * 10, 9, 12, 2.3, 2.2, 2.3], [s * 9.5, 8.5, 15.5, isMajor ? 3.6 : 2.9, isMajor ? 3.1 : 2.4, 3.6]], (x, y, z) =>
        y > 9 ? coralSpeck(x, y, z) : shellIvory(x, y, z)
      );
      wg.sweep([[s * 8.2, 8.2, 17.5, 2.0, 1.8, 2.2], [s * 4.5, 7.8, 20.5, 1.5, 1.4, 1.8]], shellIvory);
    });
  }

  // 4 pairs of high-arched swift-running beach legs (`leg_L1..4_*`, `leg_R1..4_*`) grounded at y = 0!
  const legZs = [6, 2, -2, -6];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const idx = k + 1;
      const lz = legZs[k];
      const zSpread = (1.5 - k) * 2.5;
      const kneeX = s * (15 + (k === 1 || k === 2 ? 1.5 : 0));
      const footX = s * (20 + (k === 1 || k === 2 ? 1.5 : 0));
      const parentId = k < 2 ? 'torso' : 'pelvis';
      wBone(`leg_${side}${idx}_upper`, parentId, [s * 9, 11, lz], [-21, 21, 8, 18, lz - 5, lz + 5], (wg) => {
        wg.sweep([[s * 9, 11, lz, 2.0, 2.0, 2.0], [kneeX, 14.5, lz + zSpread * 0.4, 1.8, 1.8, 1.8]], fineSand);
      });
      wBone(`leg_${side}${idx}_lower`, `leg_${side}${idx}_upper`, [Math.round(kneeX), 14.5, Math.round(lz + zSpread * 0.4)], [-24, 24, 0, 17, lz - 7, lz + 7], (wg) => {
        wg.sweep(
          [
            [kneeX, 14.5, lz + zSpread * 0.4, 1.7, 1.7, 1.7],
            [footX, 1.2, lz + zSpread, 1.5, 1.4, 1.5],
          ],
          (x, y, z) => (y < 4 ? dactylBrown(x, y, z) : fineSand(x, y, z))
        );
        wg.ellipsoid(footX, 1.0, lz + zSpread, 1.5, 1.0, 1.5, dactylBrown);
      });
    }
  }

  return complete();
}

/* ============================================================================
 * PART 2 WILDLIFE REGISTRY & UPGRADER (16 Species; Sika Deer & Part 1 No-Op!)
 * ========================================================================== */

export const PART2_WILDLIFE_SPECS = Object.freeze({
  c10_amb_lotus_pond_frogs: {
    vs: 0.0065,
    build: buildLotusPondFrog,
    span: [31, 31, 44],
  },
  c10_amb_eave_house_swallows: {
    vs: 0.0062,
    build: buildEaveHouseSwallow,
    span: [59, 30, 55],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_eave_house_swallows.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_eave_house_swallows.availableActions,
  },
  c10_amb_ridge_tree_sparrows: {
    vs: 0.006,
    build: buildRidgeTreeSparrow,
    span: [49, 38, 39],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_ridge_tree_sparrows.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_ridge_tree_sparrows.availableActions,
  },
  c10_amb_beach_sand_crabs: {
    vs: 0.006,
    build: buildBeachSandCrab,
    span: [45, 34, 34],
  },
  c10_amb_riverbend_white_goose: {
    vs: 0.012,
    build: buildRiverbendWhiteGoose,
    span: [67, 61, 54],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_riverbend_white_goose.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_riverbend_white_goose.availableActions,
  },
  c10_amb_nightwood_fireflies: {
    vs: 0.0058,
    build: buildNightwoodFirefly,
    span: [55, 35, 48],
  },
  c10_amb_blossom_butterflies: {
    vs: 0.0058,
    build: buildBlossomButterfly,
    span: [65, 38, 41],
  },
  c10_amb_alpine_bighorn_sheep: {
    vs: 0.016,
    build: buildAlpineBighornSheep,
    span: [37, 77, 74],
  },
  c10_amb_tundra_snowy_owl: {
    vs: 0.011,
    build: buildTundraSnowyOwl,
    span: [69, 48, 38],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_tundra_snowy_owl.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_tundra_snowy_owl.availableActions,
  },
  c10_amb_dune_fennec_fox: {
    vs: 0.0085,
    build: buildDuneFennecFox,
    span: [29, 45, 61],
  },
  c10_amb_redrock_sun_lizard: {
    vs: 0.0065,
    build: buildRedrockSunLizard,
    span: [36, 31, 68],
  },
  c10_amb_snowfield_ptarmigan: {
    vs: 0.009,
    build: buildSnowfieldPtarmigan,
    span: [59, 38, 48],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_snowfield_ptarmigan.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_snowfield_ptarmigan.availableActions,
  },
  c10_amb_brook_little_beaver: {
    vs: 0.0105,
    build: buildBrookLittleBeaver,
    span: [21, 32, 64],
  },
  c10_amb_cliff_grey_rockdove: {
    vs: 0.0085,
    build: buildCliffGreyRockdove,
    span: [57, 40, 48],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_cliff_grey_rockdove.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_cliff_grey_rockdove.availableActions,
  },
  c10_amb_gobi_longleg_jerboa: {
    vs: 0.0062,
    build: buildGobiLonglegJerboa,
    span: [21, 42, 57],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_gobi_longleg_jerboa.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_gobi_longleg_jerboa.availableActions,
  },
  c10_amb_nightwood_longear_bat: {
    vs: 0.006,
    build: buildNightwoodLongearBat,
    span: [65, 44, 29],
    motionProfile: W04_PART2_MOTION_SPECS.c10_amb_nightwood_longear_bat.motionProfile,
    availableActions: W04_PART2_MOTION_SPECS.c10_amb_nightwood_longear_bat.availableActions,
  },
});

export function upgradePart2AmbientWildlifeEntry(entry) {
  if (!entry || entry.id === GOLDEN_SIKA_DEER_ID) {
    return entry;
  }
  const cfg = PART2_WILDLIFE_SPECS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.motionProfile) overrides.motionProfile = cfg.motionProfile;
  if (cfg.availableActions) overrides.availableActions = cfg.availableActions;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}

export const PART2_WILDLIFE_UPGRADED_IDS = Object.freeze(Object.keys(PART2_WILDLIFE_SPECS));
