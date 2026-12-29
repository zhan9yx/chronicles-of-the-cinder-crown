/**
 * @file src/content/packs/fauna/creature_families_wildlife/fam_sparrow.js
 * Session 4 P3+P4 Wildlife Creature Family: `sparrow` (檐下麻雀).
 * Archetype: `avian_winged` (`avian` rig, 19 bones, 4-fold articulated wings).
 * Looks (4): ranks (`adult`, `young`) x forms (`base`, `round_wing`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.035,
        0.021,
        0.028
      ],
      "max": [
        -0.021,
        0.035,
        0.042
      ]
    },
    "center": [
      -0.028,
      0.028,
      0.035
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#7e3921",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.021,
        0.021,
        0.028
      ],
      "max": [
        0.035,
        0.035,
        0.042
      ]
    },
    "center": [
      0.028,
      0.028,
      0.035
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#7e3921",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}


const VOXEL_SIZE_ADULT = 0.007;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 'chestnut_alert',
});

const _W8A_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.035, 0.021, 0.028], max: [-0.021, 0.035, 0.042] }, center: [-0.028, 0.028, 0.035], facing: [-1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#2b1e16', eyelidHex: '#7e3921', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.028, 0.021, 0.028], max: [0.042, 0.035, 0.042] }, center: [0.035, 0.028, 0.035], facing: [1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#2b1e16', eyelidHex: '#7e3921', nocturnal: false },
]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_ADULT, 1 * VOXEL_SIZE_ADULT]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_ADULT, 1 * VOXEL_SIZE_ADULT]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 1.4 * VOXEL_SIZE_ADULT, 10 * VOXEL_SIZE_ADULT]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  eyeProfile,
  emergentActions: Object.freeze(['seed_peck', 'eaves_hop', 'dust_bathe']),
  strideHz: 1.85,
  wingAsymmetry: 0.08,
  glideRatio: 0.35,
  idle: 'preen',
  breath: 0.003,
  curiosity: 0.26,
  tailLag: 0.45,
});

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'hit_flinch',
  'death',
  'walk',
  'fly_flap',
  'sleep',
  'land',
  'graze',
  'takeoff',
]);

function sweepLimb(g, samples, color, mat = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 2.0));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.max(0.85, a[3] + (b[3] - a[3]) * t),
        Math.max(0.85, a[4] + (b[4] - a[4]) * t),
        Math.max(0.85, a[5] + (b[5] - a[5]) * t),
        color,
        mat
      );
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

function createWorldRig(id, vs, ctx = {}, options = {}) {
  const { bone: _origBone, complete } = rig(id, vs, 'avian', ctx, options);
  const _w13Primary = (bn) => (bn.startsWith('leg_') || bn.startsWith('foot_') ? 'scale' : 'feather');
  const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
    const r = (rgb >>> 16) & 0xFF, gg = (rgb >>> 8) & 0xFF, b = rgb & 0xFF;
    const lum = r * 0.299 + gg * 0.587 + b * 0.114;
    if (bn === 'head' && z >= dims[2] - 5) return 'plaster'; // keratin beak
    if (bn.startsWith('foot_') && y <= 1 && lum > 110) return 'plaster'; // claws
    return p;
  };
  const bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (!dims || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      const _p = _w13Primary(boneName);
      g.materialKeys = [_p];
      if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
        g._matIndexByKey.set(_p, 1);
      }
      drawFn(g);
      const [dx, dy, dz] = dims;
      const cells = g.cells;
      if (cells && typeof g._resolveMatId === 'function') {
        for (let y = 0; y < dy; y++) {
          for (let z = 0; z < dz; z++) {
            for (let x = 0; x < dx; x++) {
              const idx = x + z * dx + y * dx * dz;
              const val = cells[idx];
              if (!val || (val >>> 24) !== 1) continue;
              const rgb = val & 0xFFFFFF;
              const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
              if (mk && mk !== _p) {
                const mid = g._resolveMatId(mk);
                cells[idx] = ((mid & 0xFF) << 24) | rgb;
              }
            }
          }
        }
      }
    });
  };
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
        clear(x, y, z) {
          g.clear(Math.round(x) - wx0, Math.round(y) - wy0, Math.round(z) - wz0);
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
      };
      sculptFn(wg);
      if (sealMat) {
        sealLocalGrid(g, anchor[0], anchor[1], anchor[2], wrap(sealMat));
      }
    });
  }

  return { wBone, complete };
}

function buildFourFoldSparrowWing(wBone, s, side, cfg) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const { cuts, ridge, lead, chordAt, camber, minY, maxY, minZ, maxZ, sparMat, shadeFn, roundWing } = cfg;

  for (let i = 0; i < 4; i += 1) {
    const uStart = cuts[i];
    const uEnd = cuts[i + 1];
    const boneName = `wing_${side}_${names[i]}`;
    const parentName = i === 0 ? 'torso' : `wing_${side}_${names[i - 1]}`;
    const pivot = [s * uStart, ridge(uStart), lead(uStart)];
    const overlap = i === 0 ? 3 : 2;
    const xLo = s < 0 ? -uEnd - 3 : uStart - overlap - 2;
    const xHi = s < 0 ? -uStart + overlap + 2 : uEnd + 3;

    wBone(
      boneName,
      parentName,
      pivot,
      [xLo, xHi, minY, maxY, minZ, maxZ],
      (wg) => {
        // Deep socket plug across the hinge pivot for LOD0 and LOD1 continuity.
        wg.ellipsoid(
          s * (uStart - 0.5),
          ridge(uStart),
          lead(uStart) - 1,
          2.6,
          2.2,
          2.8,
          sparMat
        );

        for (let u = uStart - overlap; u <= uEnd; u += 1) {
          const clampedU = Math.max(cuts[0], Math.min(cuts[4], u));
          const along = (clampedU - uStart) / Math.max(1, uEnd - uStart);
          const top = ridge(clampedU);
          const front = lead(clampedU);
          const chord = chordAt(clampedU, i, along);
          let prevY = top;
          for (let dz = 0; dz <= chord; dz += 1) {
            const frac = dz / Math.max(1, chord);
            const drop = Math.round(
              camber *
                (frac * 0.68 + 0.32 * Math.sin(Math.PI * frac)) *
                (0.45 + 0.55 * Math.sin(Math.PI * Math.max(0, Math.min(1, along))))
            );
            const curY = top - drop;
            const yLo = Math.min(prevY, curY) - 1;
            const yHi = dz <= 2 ? Math.max(prevY, curY) + 1 : Math.max(prevY, curY);
            for (let yy = yLo; yy <= yHi; yy += 1) {
              const col = shadeFn(s * u, yy, front - dz, i, dz, chord, clampedU);
              if (col != null) wg.set(s * u, yy, front - dz, col);
            }
            prevY = curY;
          }
        }

        // Extra scalloped primary feather lobe for `round_wing` form.
        if (roundWing && i === 3) {
          const tipU = uEnd - 1;
          wg.ellipsoid(
            s * tipU,
            ridge(tipU) - 1,
            lead(tipU) - 3,
            2.4,
            1.6,
            3.2,
            (x, y, z) => shadeFn(x, y, z, 3, 4, 6, tipU)
          );
        }

        wg.line(
          [
            [s * (uStart - 1), ridge(uStart), lead(uStart)],
            [s * uEnd, ridge(uEnd), lead(uEnd)],
          ],
          sparMat,
          1.45
        );
      },
      sparMat
    );
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const look = ctx.look || {};
  const isYoung = look.rank === 'young';
  const isRoundWing = look.form === 'round_wing';

  // Adult height ~0.21m (y=0..30 at vs=0.007); young scaled ~0.78x (~0.165m).
  const vs = isYoung ? 0.0055 : 0.007;

  // Plumage palette: chestnut crown, white cheek, black ear spot, streaked brown mantle, cream belly.
  const crown = paint('feather', isYoung ? 0x9b7252 : isRoundWing ? 0x8c3c22 : 0x7e3921);
  const mantle = paint('feather', isYoung ? 0x9d7a58 : isRoundWing ? 0x97633b : 0x8c603c);
  const covertWarm = paint('feather', isRoundWing ? 0xa56236 : 0x7a5032);
  const wingDark = paint('feather', isYoung ? 0x5c4635 : 0x3f2c1f);
  const wingBar = paint('feather', isYoung ? 0xefe3ce : 0xe8d9be);
  const belly = paint('feather', isYoung ? 0xebe3d4 : 0xe2d9ca);
  const cheekWhite = paint('feather', isYoung ? 0xf2ece0 : 0xf6f2ea);
  const bibBlack = paint('feather', isYoung ? 0x453d3b : 0x201e20);
  const beakTone = paint('scale', isYoung ? 0x594a3c : 0x2d292a);
  const tarsus = paint('scale', isYoung ? 0xb48660 : 0xa3714a);

  const { wBone, complete } = createWorldRig(
    ctx.id || 'c4_wildlife_sparrow',
    vs,
    ctx,
    {
      motionProfile: MOTION_PROFILE,
      motionFit: ctx.motionFit ?? MOTION_FIT,
      availableActions: AVAILABLE_ACTIONS,
      solve(n, t, clip) {
        if (clip === 'walk' || clip === 'run') {
          if (n.name === 'head') n.rotation.x += 0.14 * Math.sin(t * 10);
          if (n.name === 'tail_0') n.rotation.x += 0.08 * Math.sin(t * 10);
        } else if (clip === 'fly') {
          if (n.name.startsWith('tail')) n.rotation.x -= 0.16 + 0.07 * Math.sin(t * 6);
        }
      },
    }
  );

  // Pelvis & rump (y = 13, z = -4). Keep all body voxels well above y = 0.
  wBone('pelvis', 'root', [0, 13, -4], [-9, 9, 7, 20, -12, 5], (wg) => {
    const rx = isYoung ? 6.6 : 6.0;
    const ry = isYoung ? 5.6 : 5.2;
    wg.ellipsoid(0, 13, -4, rx, ry, 6.4, (x, y, z) => (y < 12 ? belly(x, y, z) : mantle(x, y, z)));
    wg.ellipsoid(0, 14, 1, 3.4, 3.2, 3.2, mantle);
  });

  // Plump sparrow breast & streaked mantle torso (pivot [0, 14, 1]).
  wBone('torso', 'pelvis', [0, 14, 1], [-10, 10, 8, 23, -6, 12], (wg) => {
    const rx = isYoung ? 7.6 : 7.0;
    const ry = isYoung ? 6.8 : 6.2;
    wg.ellipsoid(0, 15, 3, rx, ry, 7.6, (x, y, z) => {
      if (y < 14 && z > 1) return belly(x, y, z);
      if (Math.abs(x) % 3 === 0 && y > 16) return wingDark(x, y, z);
      return mantle(x, y, z);
    });
    // Throat bib & upper breast puff (exact symmetric 4-bin range x=-3..3 under even wx0)
    wg.ellipsoid(0, 16, 9, 3.3, 3.5, 2.8, isYoung ? belly : bibBlack);
    // Deep socket collar toward pelvis and neck
    wg.ellipsoid(0, 14, -1, 3.8, 3.4, 3.2, mantle);
    wg.ellipsoid(0, 19, 7, 3.8, 3.4, 3.4, mantle);
  });

  // Short feathered neck (pivot [0, 19, 7], even wx0=-8 to match head/torso lodStep=2 bins).
  wBone('neck', 'torso', [0, 19, 7], [-8, 8, 15, 25, 2, 13], (wg) => {
    wg.sweep(
      [
        [0, 18, 6, 4.6, 4.2, 4.2],
        [0, 22, 9, 4.2, 4.0, 4.0],
      ],
      (x, y, z) => (z > 9 && y < 21 && Math.abs(x) <= 3 ? (isYoung ? belly(x, y, z) : bibBlack(x, y, z)) : crown(x, y, z))
    );
  });

  // Head with chestnut crown, smooth white cheeks, dark eyes & integral conical beak.
  // With wx0=-8 (even), lodStep=2 dx=1 winners mirror across x=0 as:
  //   [-6,-5](-5) <-> [4,5](+5),  [-4,-3](-3) <-> [2,3](+3),  [-2,-1](-1) <-> [0,1](+1).
  wBone('head', 'neck', [0, 22, 9], [-8, 8, 18, 31, 4, 21], (wg) => {
    const hRad = isYoung ? 5.2 : 4.9;
    wg.ellipsoid(0, 24, 11, hRad, hRad, 5.5, (x, y, z) => {
      if (y >= 25) return crown(x, y, z);
      if (Math.abs(x) >= 3 && z >= 9 && z <= 14) return cheekWhite(x, y, z);
      if (z >= 14 && y <= 22 && Math.abs(x) <= 3) return isYoung ? belly(x, y, z) : bibBlack(x, y, z);
      return mantle(x, y, z);
    });
    // Socket core into neck
    wg.ellipsoid(0, 21, 8, 3.6, 3.2, 3.2, crown);

    // Clear any stray outer voxel at |x| >= 6 so no extra [6,7] bin protrudes on +X.
    for (const dx of [-8, -7, -6, 6, 7, 8]) {
      for (let y = 20; y <= 30; y += 1) {
        for (let z = 6; z <= 18; z += 1) wg.clear(dx, y, z);
      }
    }

    // Exact lodStep=2 mirror-symmetric white cheeks, Living Eyes, and continuous chestnut crown.
    // Eye bins: [-6,-5] (-5) <-> [4,5] (+5), y=25..26, z=13..14 (single uniform color, zero bleed).
    for (let y = 25; y <= 26; y += 1) {
      for (let z = 13; z <= 14; z += 1) {
        for (const x of [-4, -3, -2, -1, 0, 1, 2, 3]) wg.set(x, y, z, cheekWhite);
        for (const x of [-6, -5, 4, 5]) wg.set(x, y, z, 0x161416, 'eye_cornea');
      }
    }
    // Smooth white cheeks below eyes (y=23..24) across full symmetric span
    for (let y = 23; y <= 24; y += 1) {
      for (let z = 11; z <= 14; z += 1) {
        for (const x of [-5, -4, -3, 3, 4, 5]) wg.set(x, y, z, cheekWhite);
      }
    }
    // Continuous chestnut crown above eyes (y=27..29)
    for (let y = 27; y <= 28; y += 1) {
      for (let z = 13; z <= 14; z += 1) {
        for (const x of [-4, -3, 2, 3]) wg.set(x, y, z, crown);
        for (const x of [-6, -5, 4, 5]) wg.set(x, y, z, crown, 'eyelid_skin');
      }
    }
    for (let z = 13; z <= 14; z += 1) {
      for (const x of [-4, -3, 2, 3]) wg.set(x, 29, z, crown);
    }

    // Integral short conical seed-cracking beak (no separate jaw bone -> 0 oral cavity issues)
    const beakLen = isYoung ? 17.5 : 19;
    wg.sweep(
      [
        [0, 23.6, 14.5, 2.3, 2.1, 1.8],
        [0, 23.4, beakLen, 1.0, 1.0, 1.3],
      ],
      beakTone
    );
  });

  // Four-fold articulated wings (`shoulder -> inner -> wrist -> tip`).
  const wingCuts = isRoundWing ? [5, 9, 14, 19, 24] : [5, 9, 14, 19, 25];
  const wingSpan = wingCuts[4] - wingCuts[0];
  const sparrowWingCfg = {
    cuts: wingCuts,
    ridge: (u) => 18 + Math.round(1.6 * Math.sin(((u - 5) / wingSpan) * Math.PI)),
    lead: (u) => 6 - Math.round(((u - 5) / wingSpan) * (isRoundWing ? 4 : 5)),
    chordAt: (u, foldIdx) => {
      const t = (u - 5) / wingSpan;
      if (isRoundWing) {
        // Broader, rounder wingtip profile across wrist & tip.
        const base = 10.5 - t * 3.4 + (foldIdx >= 2 ? 1.2 * Math.sin(t * Math.PI) : 0);
        return Math.max(5, Math.round(base));
      }
      return Math.max(4, Math.round(9.8 - t * 5.2));
    },
    camber: isRoundWing ? 2.4 : 2.0,
    minY: 11,
    maxY: 23,
    minZ: -11,
    maxZ: 10,
    sparMat: mantle,
    roundWing: isRoundWing,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (foldIdx <= 1 && dz >= Math.floor(chord * 0.45) && dz <= Math.floor(chord * 0.65)) {
        return wingBar(wx, wy, wz);
      }
      if (foldIdx === 0 && dz < Math.floor(chord * 0.45)) {
        return covertWarm(wx, wy, wz);
      }
      if (foldIdx >= 2 || dz >= chord - 1) {
        return wingDark(wx, wy, wz);
      }
      return mantle(wx, wy, wz);
    },
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldSparrowWing(wBone, s, side, sparrowWingCfg);

    // Leg (`leg_L` / `leg_R`) from pelvis down to ankle at y = 5
    wBone(`leg_${side}`, 'pelvis', [s * 3, 10, -1], [-9, 9, 3, 14, -6, 5], (wg) => {
      wg.ellipsoid(s * 3, 11, -1, 2.4, 2.6, 2.4, belly);
      wg.sweep(
        [
          [s * 3, 10, -1, 2.1, 2.3, 2.2],
          [s * 3.6, 5, -1.5, 1.7, 1.8, 1.8],
        ],
        (x, y, z) => (y >= 7 ? belly(x, y, z) : tarsus(x, y, z))
      );
    });

    // Foot (`foot_L` / `foot_R`): tarsus + 3 forward toes + 1 rear hallux, strictly grounded at y = 0.
    wBone(`foot_${side}`, `leg_${side}`, [s * 4, 5, -1], [-10, 10, 0, 9, -7, 7], (wg) => {
      // Deep ankle socket core
      wg.ellipsoid(s * 3.7, 5.5, -1.5, 1.9, 2.0, 1.9, tarsus);
      wg.sweep(
        [
          [s * 3.8, 5, -1.5, 1.5, 1.5, 1.5],
          [s * 4, 1, 0, 1.35, 1.1, 1.35],
        ],
        tarsus
      );
      // 3 forward toes resting flat at y = 0..1
      for (const tx of [-2, 0, 2]) {
        wg.line(
          [
            [s * 4, 1, 0],
            [s * 4 + tx, 0, 5],
          ],
          tarsus,
          0.95
        );
        wg.set(s * 4 + tx, 0, 5, tarsus);
      }
      // 1 rear hallux resting flat at y = 0..1
      wg.line(
        [
          [s * 4, 1, 0],
          [s * 4, 0, -4],
        ],
        tarsus,
        0.95
      );
      wg.set(s * 4, 0, -4, tarsus);
      // Guarantee flat footpad voxels at y = 0 directly under tarsus
      wg.box(s * 4 - 1, 0, -1, s * 4 + 1, 0, 1, tarsus);
    });
  }

  // Cocked notched tail feathers (`tail_0` -> `tail_1`). Young has a slightly stubbier tail.
  const tailMidZ = isYoung ? -13 : -15;
  const tailTipZ = isYoung ? -18 : -22;
  const tailTipY = isYoung ? 17 : 19;

  wBone('tail_0', 'pelvis', [0, 14, -9], [-7, 7, 10, 20, -18, -4], (wg) => {
    wg.ellipsoid(0, 14, -8, 3.6, 2.4, 2.6, mantle);
    wg.sweep(
      [
        [0, 14, -8, 3.4, 2.2, 2.4],
        [0, 16, tailMidZ, 3.8, 1.7, 2.4],
      ],
      mantle
    );
  });

  wBone('tail_1', 'tail_0', [0, 16, tailMidZ], [-8, 8, 12, 23, -25, -10], (wg) => {
    wg.ellipsoid(0, 16, tailMidZ + 1, 3.2, 2.0, 2.4, mantle);
    for (const s of [-1, 1]) {
      wg.sweep(
        [
          [s * 1.4, 16, tailMidZ, 2.1, 1.4, 2.0],
          [s * 2.5, tailTipY, tailTipZ, 1.8, 1.2, 1.8],
        ],
        wingDark
      );
    }
  });

  const handle = complete();
  handle.motionFit = MOTION_FIT;
  return handle;
}

export const entry = Object.freeze({
  id: 'c4_wildlife_sparrow',
  name: '檐下麻雀',
  category: 'fauna',
  creatureFamily: {
    version: 1,
    id: 'sparrow',
    ranks: ['adult', 'young'],
    forms: ['base', 'round_wing'],
  },
  eyeProfile,
  eyeSockets,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
});

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}
