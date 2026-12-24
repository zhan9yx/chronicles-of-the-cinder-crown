/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 08 (Carbon-10):
 * Part 1/2 articulated V3 wildlife sculpts for `pack_c10_ambient_wildlife_and_critters`
 * (15 species upgraded; official Golden Exemplar `c10_amb_forest_sika_deer` is strictly
 * preserved untouched via early pass-through):
 *
 *  Quadrupeds (18+ standard joints, `graze` special clip):
 *    1. `c10_amb_redtail_squirrel`
 *    2. `c10_amb_thicket_grey_hare`
 *    3. `c10_amb_meadow_hedgehog`
 *    4. `c10_amb_striped_leopard_cat`
 *    5. `c10_amb_broadleaf_wild_boar`
 *    6. `c10_amb_yellowbelly_weasel`
 *    9. `c10_amb_slope_little_marmot`
 *
 *  Avians (15+ joints with inner/outer wings, `fly` special clip):
 *    7. `c10_amb_hollow_woodpecker`
 *    8. `c10_amb_woodland_pheasant`
 *   10. `c10_amb_plaza_white_doves`
 *   11. `c10_amb_reef_white_seagull`
 *   13. `c10_amb_shoal_white_egret`
 *   14. `c10_amb_reed_green_mallard`
 *
 *  Arachnid / Crustacean (23 joints, `scuttle` special clip):
 *   12. `c10_amb_redclaw_fiddler_crab`
 *
 *  Serpentine Aquatic (11 joints, `swim` special clip):
 *   15. `c10_amb_stream_red_koi`
 */

import { paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile } from '../../../../core/creature_motion/AnatomyLoft.js';

const GOLDEN_SIKA_DEER_ID = 'c10_amb_forest_sika_deer';

function setC(g, x, y, z, mat) {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat);
}

/**
 * Stamps a `2x2x2` solid joint core at `(ax, ay, az)` so:
 *  1. Global bind-pose coordinate `bone.origin` is guaranteed occupied (0 `DETACHED_*`).
 *  2. `downsample(2)` at `lodLevel === 1` always retains >= 2 voxels in its anchor cell (0 `Empty bone`).
 * Then prunes any stray unattached voxel so every bone grid has `components === 1` (0 `DISCONNECTED`).
 */
function sealBone(g, ax, ay, az, coreMat) {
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
    if (cells[i] && !vis[i]) {
      cells[i] = 0;
    }
  }
}

/* ============================================================================
 * GROUP A: 7 ARTICULATED FOREST & MEADOW QUADRUPEDS (23 nodes, `graze` clip)
 * ========================================================================== */

const QUADRUPED_PROFILES = Object.freeze({
  c10_amb_redtail_squirrel: {
    vs: 0.0065,
    coat: paint('fur', 0xad4f24),
    coatAlt: paint('fur', 0x823718),
    belly: paint('fur', 0xf2e3ce),
    accent: paint('fur', 0xd65b24),
    pawCol: 0x5c321c,
    noseCol: 0x241510,
    eyeCol: 0x1a120e,
    pelvisOrigin: [0, 12, -8],
    pelvisR: [7, 7, 8],
    torsoOrigin: [0, 16, 2],
    torsoR: [6.5, 7, 9],
    neck0Origin: [0, 20, 8],
    neck1Origin: [0, 23, 11],
    headOrigin: [0, 25, 13],
    headR: [5.5, 5.5, 6.5],
    snoutR: [3.5, 3.5, 4.5],
    earTip: [3, 9, -2],
    earTuft: true,
    frontHip: [5, 15, 6],
    frontKnee: [5, 9, 9],
    frontPaw: [5, 3, 10],
    backHip: [6, 12, -8],
    backKnee: [6, 6, -5],
    backPaw: [6, 2, -2],
    limbR: [2.8, 2.0, 3.2, 2.2],
    tailChain: [
      { origin: [0, 15, -13], delta: [0, 11, -5], r: 5.5 },
      { origin: [0, 26, -18], delta: [0, 11, 4], r: 6.2 },
      { origin: [0, 37, -14], delta: [0, 2, 9], r: 5.2 },
    ],
    variant: 'squirrel',
  },

  c10_amb_thicket_grey_hare: {
    vs: 0.009,
    coat: paint('fur', 0x827a70),
    coatAlt: paint('fur', 0x5e574f),
    belly: paint('fur', 0xf2eee8),
    accent: paint('fur', 0xd6b4ad),
    pawCol: 0x6e665d,
    noseCol: 0xc98b84,
    eyeCol: 0x1f1916,
    pelvisOrigin: [0, 15, -9],
    pelvisR: [8, 8.5, 9.5],
    torsoOrigin: [0, 17, 3],
    torsoR: [7, 7.5, 10],
    neck0Origin: [0, 22, 10],
    neck1Origin: [0, 26, 13],
    headOrigin: [0, 29, 15],
    headR: [5.5, 6, 7.5],
    snoutR: [4, 4, 5],
    earTip: [4, 16, -4],
    blackEarTip: true,
    frontHip: [5, 15, 8],
    frontKnee: [5, 8, 9],
    frontPaw: [5, 2, 11],
    backHip: [7, 15, -9],
    backKnee: [7, 7, -4],
    backPaw: [7, 2, 1],
    limbR: [2.8, 2.0, 4.2, 2.4],
    longHindFoot: true,
    tailChain: [
      { origin: [0, 17, -17], delta: [0, 4, -3], r: 3.8 },
      { origin: [0, 21, -20], delta: [0, 3, -2], r: 3.5 },
      { origin: [0, 24, -22], delta: [0, 2, -1], r: 2.6 },
    ],
    variant: 'hare',
  },

  c10_amb_meadow_hedgehog: {
    vs: 0.0055,
    coat: paint('fur', 0x5c493b),
    coatAlt: paint('scale', 0x3f3127),
    belly: paint('fur', 0xdecbb6),
    accent: paint('thatch', 0xd8c8b4),
    pawCol: 0x4d3c31,
    noseCol: 0x181311,
    eyeCol: 0x14100e,
    pelvisOrigin: [0, 11, -7],
    pelvisR: [10, 9.5, 10],
    torsoOrigin: [0, 11, 4],
    torsoR: [10.5, 10, 11],
    neck0Origin: [0, 10, 12],
    neck1Origin: [0, 10, 15],
    headOrigin: [0, 10, 17],
    headR: [6, 5.5, 6.5],
    snoutR: [3.8, 3.5, 5.5],
    earTip: [3, 4, -1],
    frontHip: [6, 8, 8],
    frontKnee: [6, 5, 9],
    frontPaw: [6, 2, 11],
    backHip: [6, 8, -7],
    backKnee: [6, 5, -6],
    backPaw: [6, 2, -4],
    limbR: [2.6, 2.0, 2.8, 2.0],
    tailChain: [
      { origin: [0, 9, -16], delta: [0, -1, -3], r: 2.4 },
      { origin: [0, 8, -19], delta: [0, -1, -2], r: 2.0 },
      { origin: [0, 7, -21], delta: [0, 0, -2], r: 1.7 },
    ],
    variant: 'hedgehog',
  },

  c10_amb_striped_leopard_cat: {
    vs: 0.0105,
    coat: paint('fur', 0xc29256),
    coatAlt: paint('fur', 0x3b2c20),
    belly: paint('fur', 0xf0e4d2),
    accent: paint('fur', 0x7d5a38),
    pawCol: 0xd9ccb8,
    noseCol: 0xc46b62,
    eyeCol: 0x2fa855,
    pelvisOrigin: [0, 19, -13],
    pelvisR: [6.5, 7, 10],
    torsoOrigin: [0, 20, 4],
    torsoR: [7, 7.5, 13],
    neck0Origin: [0, 23, 14],
    neck1Origin: [0, 26, 18],
    headOrigin: [0, 28, 21],
    headR: [6, 5.8, 6.5],
    snoutR: [4, 3.5, 4.5],
    earTip: [3, 6, -1],
    frontHip: [5, 19, 11],
    frontKnee: [5, 10, 10],
    frontPaw: [5, 2, 12],
    backHip: [5, 19, -12],
    backKnee: [5, 10, -14],
    backPaw: [5, 2, -12],
    limbR: [2.8, 2.1, 3.2, 2.1],
    tailChain: [
      { origin: [0, 21, -22], delta: [0, -3, -9], r: 2.5 },
      { origin: [0, 18, -31], delta: [0, -2, -9], r: 2.3 },
      { origin: [0, 16, -40], delta: [0, 3, -8], r: 2.1 },
    ],
    variant: 'leopard_cat',
  },

  c10_amb_broadleaf_wild_boar: {
    vs: 0.018,
    coat: paint('fur', 0x4a3c33),
    coatAlt: paint('fur', 0x241d19),
    belly: paint('fur', 0x6b594d),
    accent: paint('plaster', 0xebe2ce),
    pawCol: 0x211b18,
    noseCol: 0x8f736b,
    eyeCol: 0x1c1410,
    pelvisOrigin: [0, 22, -15],
    pelvisR: [9.5, 10.5, 12],
    torsoOrigin: [0, 24, 5],
    torsoR: [11.5, 13.5, 16],
    neck0Origin: [0, 25, 18],
    neck1Origin: [0, 24, 23],
    headOrigin: [0, 23, 27],
    headR: [8, 8.5, 9],
    snoutR: [5, 5, 8],
    earTip: [4, 6, -3],
    frontHip: [7, 21, 12],
    frontKnee: [7, 11, 11],
    frontPaw: [7, 2, 12],
    backHip: [7, 21, -14],
    backKnee: [7, 11, -16],
    backPaw: [7, 2, -15],
    limbR: [4.0, 2.6, 4.2, 2.6],
    tailChain: [
      { origin: [0, 25, -26], delta: [0, -4, -5], r: 2.2 },
      { origin: [0, 21, -31], delta: [0, -4, -4], r: 1.9 },
      { origin: [0, 17, -35], delta: [0, -2, -4], r: 2.4 },
    ],
    variant: 'boar',
  },

  c10_amb_yellowbelly_weasel: {
    vs: 0.0062,
    coat: paint('fur', 0x9e6637),
    coatAlt: paint('fur', 0x694122),
    belly: paint('fur', 0xf7de82),
    accent: paint('fur', 0xd99e5b),
    pawCol: 0x59371e,
    noseCol: 0x211510,
    eyeCol: 0x17110e,
    pelvisOrigin: [0, 9, -12],
    pelvisR: [5.5, 6, 9],
    torsoOrigin: [0, 13, 2],
    torsoR: [5.2, 5.8, 10],
    neck0Origin: [0, 18, 10],
    neck1Origin: [0, 24, 13],
    headOrigin: [0, 28, 15],
    headR: [4.8, 4.5, 6],
    snoutR: [3.2, 3.0, 4.5],
    earTip: [3, 3, -1],
    frontHip: [4, 12, 7],
    frontKnee: [4, 6, 8],
    frontPaw: [4, 2, 10],
    backHip: [4, 9, -11],
    backKnee: [4, 5, -12],
    backPaw: [4, 2, -10],
    limbR: [2.4, 1.9, 2.6, 1.9],
    tailChain: [
      { origin: [0, 9, -20], delta: [0, -1, -7], r: 2.8 },
      { origin: [0, 8, -27], delta: [0, 1, -7], r: 3.0 },
      { origin: [0, 9, -34], delta: [0, 2, -6], r: 2.4 },
    ],
    variant: 'weasel',
  },

  c10_amb_slope_little_marmot: {
    vs: 0.009,
    coat: paint('fur', 0x876748),
    coatAlt: paint('fur', 0x57402c),
    belly: paint('fur', 0xd9bc96),
    accent: paint('plaster', 0xf5efe4),
    pawCol: 0x2e231a,
    noseCol: 0x241a14,
    eyeCol: 0x17120e,
    pelvisOrigin: [0, 12, -6],
    pelvisR: [10, 10, 9.5],
    torsoOrigin: [0, 21, 1],
    torsoR: [9, 10, 8.5],
    neck0Origin: [0, 29, 3],
    neck1Origin: [0, 32, 4],
    headOrigin: [0, 35, 5],
    headR: [6.5, 6, 6.8],
    snoutR: [4.5, 4, 4.5],
    earTip: [2, 3, -1],
    frontHip: [6, 22, 6],
    frontKnee: [6, 16, 10],
    frontPaw: [6, 13, 12],
    backHip: [7, 11, -5],
    backKnee: [7, 5, -3],
    backPaw: [7, 2, 1],
    limbR: [3.2, 2.3, 3.8, 2.5],
    tailChain: [
      { origin: [0, 10, -14], delta: [0, -3, -5], r: 3.4 },
      { origin: [0, 7, -19], delta: [0, -2, -5], r: 3.2 },
      { origin: [0, 5, -24], delta: [0, 0, -4], r: 2.6 },
    ],
    variant: 'marmot',
  },
});

function buildArticulatedQuadruped(id, ctx = {}) {
  const cfg = QUADRUPED_PROFILES[id];
  const { bone, complete } = rig(id, cfg.vs, 'quadruped', ctx, {
    solve(n, t, clip) {
      if (cfg.variant === 'squirrel' && n.name.startsWith('tail_')) {
        n.rotation.x += 0.14 * Math.sin(t * 4 + (clip === 'run' ? 1.5 : 0));
      }
      if (cfg.variant === 'marmot' && (n.name === 'leg_FL_upper' || n.name === 'leg_FR_upper')) {
        n.rotation.x += clip === 'idle' ? -0.18 * Math.sin(2.5 * t) : 0;
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Pelvis
  const [prx, pry, prz] = cfg.pelvisR;
  bone('pelvis', 'root', cfg.pelvisOrigin, [32, 36, 32], [16, 16, 16], (g, x, y, z) => {
    g.ellipsoid(x, y, z, prx, pry, prz, (u, v, w) => (v < y - pry * 0.45 ? cfg.belly(u, v, w) : cfg.coat(u, v, w)));
    if (cfg.variant === 'hedgehog') {
      // Alternating dark-brown & cream layered dorsal spines
      for (let dz = -9; dz <= 9; dz += 2) {
        for (let dx = -9; dx <= 9; dx += 2) {
          if (dx * dx + dz * dz <= 86) {
            const sh = 6 + ((Math.abs(dx) + Math.abs(dz)) % 3);
            strand(g, [[x + dx, y + 3, z + dz], [x + dx + Math.sign(dx), y + 4 + sh, z + dz - 2]], (dx + dz) % 4 === 0 ? cfg.accent : cfg.coatAlt, 1);
          }
        }
      }
    } else if (cfg.variant === 'leopard_cat') {
      for (const s of [-1, 1]) {
        for (const dz of [-5, 1, 6]) {
          g.ellipsoid(x + s * (prx - 0.5), y + 2, z + dz, 1.5, 2, 2, cfg.coatAlt);
        }
      }
    } else if (cfg.variant === 'boar') {
      for (let dz = -10; dz <= 10; dz += 3) {
        strand(g, [[x, y + 7, z + dz], [x, y + 14, z + dz - 2]], cfg.coatAlt, 1.5);
      }
    }
    sealBone(g, x, y, z, cfg.coat);
  });

  // Torso (extends back to overlap pelvis origin or mid-spine cleanly)
  const [trx, tryy, trz] = cfg.torsoR;
  bone('torso', 'pelvis', cfg.torsoOrigin, [34, 42, 42], [17, 17, 21], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx, tryy, trz, (u, v, w) =>
      v < y - tryy * (cfg.variant === 'weasel' ? 0.15 : 0.42) && u > x - trx * 0.7 && u < x + trx * 0.7
        ? cfg.belly(u, v, w)
        : cfg.coat(u, v, w)
    );
    // Spine bridge back toward pelvis joint
    strand(
      g,
      [
        [x, y, z],
        [
          x + (cfg.pelvisOrigin[0] - cfg.torsoOrigin[0]),
          y + (cfg.pelvisOrigin[1] - cfg.torsoOrigin[1]),
          z + (cfg.pelvisOrigin[2] - cfg.torsoOrigin[2]) + Math.round(prz * 0.5),
        ],
      ],
      cfg.coat,
      Math.min(trx, prx) * 0.7
    );

    if (cfg.variant === 'hedgehog') {
      for (let dz = -10; dz <= 8; dz += 2) {
        for (let dx = -9; dx <= 9; dx += 2) {
          if (dx * dx + dz * dz <= 90) {
            const sh = 7 + ((Math.abs(dx * 3) + Math.abs(dz)) % 4);
            strand(g, [[x + dx, y + 3, z + dz], [x + dx + Math.sign(dx), y + 5 + sh, z + dz - 2]], (dx + dz) % 4 === 0 ? cfg.accent : cfg.coatAlt, 1);
          }
        }
      }
    } else if (cfg.variant === 'leopard_cat') {
      for (const s of [-1, 1]) {
        for (const [dy, dz] of [
          [3, -7],
          [-1, -2],
          [4, 3],
          [0, 8],
        ]) {
          g.ellipsoid(x + s * (trx - 0.5), y + dy, z + dz, 1.5, 2.2, 2.2, cfg.coatAlt);
        }
      }
    } else if (cfg.variant === 'boar') {
      // Prominent spiky black dorsal boar crest mane!
      for (let dz = -14; dz <= 14; dz += 3) {
        strand(g, [[x, y + 10, z + dz], [x, y + 19, z + dz - 2]], cfg.coatAlt, 2);
      }
    }
    sealBone(g, x, y, z, cfg.coat);
  });

  // Neck_0 and Neck_1
  const dN01 = cfg.neck1Origin.map((v, i) => v - cfg.neck0Origin[i]);
  const dN1H = cfg.headOrigin.map((v, i) => v - cfg.neck1Origin[i]);
  const neckR = Math.max(3, Math.round(cfg.headR[0] * 0.72));

  bone('neck_0', 'torso', cfg.neck0Origin, [24, 26, 26], [12, 10, 10], (g, x, y, z) => {
    strand(g, [[x, y, z], [x + dN01[0], y + dN01[1], z + dN01[2]]], cfg.coat, neckR);
    if (cfg.variant === 'weasel') {
      strand(g, [[x, y - 1, z + 2], [x + dN01[0], y + dN01[1] - 1, z + dN01[2] + 2]], cfg.belly, Math.max(2, neckR - 1));
    }
    if (cfg.variant === 'boar') {
      strand(g, [[x, y + neckR, z], [x + dN01[0], y + dN01[1] + neckR + 4, z + dN01[2] - 1]], cfg.coatAlt, 2);
    }
    sealBone(g, x, y, z, cfg.coat);
  });

  bone('neck_1', 'neck_0', cfg.neck1Origin, [24, 26, 26], [12, 10, 10], (g, x, y, z) => {
    strand(g, [[x, y, z], [x + dN1H[0], y + dN1H[1], z + dN1H[2]]], cfg.coat, Math.max(2.6, neckR - 0.5));
    if (cfg.variant === 'weasel') {
      strand(g, [[x, y - 1, z + 2], [x + dN1H[0], y + dN1H[1] - 1, z + dN1H[2] + 2]], cfg.belly, Math.max(2, neckR - 1.2));
    }
    sealBone(g, x, y, z, cfg.coat);
  });

  // Head
  const [hrx, hry, hrz] = cfg.headR;
  const [srx, sry, srz] = cfg.snoutR;
  bone('head', 'neck_1', cfg.headOrigin, [34, 34, 40], [17, 14, 14], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 3, hrx, hry, hrz, cfg.variant === 'hedgehog' ? cfg.belly : cfg.coat);
    g.ellipsoid(x, y - 1, z + Math.round(hrz) + 2, srx, sry, srz, cfg.variant === 'leopard_cat' || cfg.variant === 'hedgehog' || cfg.variant === 'marmot' ? cfg.belly : cfg.coat);
    // Wet nose tip / boar rooting disc
    const noseZ = z + Math.round(hrz + srz) + 1;
    g.ellipsoid(x, y - 1, noseZ, cfg.variant === 'boar' ? 4 : 2.2, cfg.variant === 'boar' ? 3.5 : 2, 2, cfg.noseCol);

    // Eyes & white eye-highlights / facial markings
    for (const s of [-1, 1]) {
      const ex = x + s * Math.max(2, Math.round(hrx - 1));
      g.ellipsoid(ex, y + 2, z + 5, 1.6, 1.8, 2, cfg.eyeCol);
      setC(g, ex + s, y + 3, z + 6, 0xffffff);
      if (cfg.variant === 'leopard_cat') {
        strand(g, [[x + s * 2, y + 5, z + 5], [x + s * 3, y + 6, z - 1]], cfg.belly, 1);
        strand(g, [[x + s * 3, y + 5, z + 4], [x + s * 4, y + 6, z - 2]], cfg.coatAlt, 1);
      }
    }
    if (cfg.variant === 'marmot') {
      // Cute white chisel incisors under upper lip
      g.box(x - 1, y - 4, noseZ - 1, x + 1, y - 2, noseZ, cfg.accent);
    }
    sealBone(g, x, y, z, cfg.coat);
  });

  // Jaw (plus boar tusks / squirrel pine-cone)
  const jawOrigin = [0, cfg.headOrigin[1] - Math.max(2, Math.round(hry * 0.55)), cfg.headOrigin[2] + 3];
  bone('jaw', 'head', jawOrigin, [28, 20, 30], [14, 10, 8], (g, x, y, z) => {
    g.ellipsoid(x, y, z + 4, Math.max(2.5, srx - 0.6), 2.3, Math.max(3.5, srz), cfg.belly);
    if (cfg.variant === 'boar') {
      // Twin curved ivory boar tusks sweeping out & up from lower jaw!
      for (const s of [-1, 1]) {
        strand(g, [[x + s * 3, y + 1, z + 7], [x + s * 7, y + 4, z + 9], [x + s * 8, y + 8, z + 8]], cfg.accent, 1.5);
      }
    } else if (cfg.variant === 'squirrel') {
      // Sculpted forest pine-cone carried beneath chin!
      g.ellipsoid(x, y - 3, z + 7, 3, 3.5, 4, cfg.coatAlt);
    }
    sealBone(g, x, y, z, cfg.belly);
  });

  // Ears & 4 Articulated 3-Segment Limbs (upper, lower, paw)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earOrigin = [s * Math.max(2, Math.round(hrx - 1.5)), cfg.headOrigin[1] + Math.round(hry * 0.7), cfg.headOrigin[2] + 1];
    bone('ear_' + side, 'head', earOrigin, [20, 26, 20], [10, 4, 10], (g, x, y, z) => {
      const [edx, edy, edz] = cfg.earTip;
      strand(g, [[x, y, z], [x + s * edx, y + edy, z + edz]], cfg.coat, 2);
      strand(g, [[x, y, z + 1], [x + s * Math.max(1, edx - 1), y + Math.max(2, edy - 2), z + edz + 1]], cfg.accent, 1);
      if (cfg.blackEarTip) {
        g.ellipsoid(x + s * edx, y + edy, z + edz, 1.8, 2.2, 1.8, 0x1c1816);
      }
      if (cfg.earTuft) {
        strand(g, [[x + s * edx, y + edy, z + edz], [x + s * (edx + 1), y + edy + 3, z + edz - 1]], cfg.accent, 1);
      }
      if (cfg.variant === 'leopard_cat') {
        setC(g, x + s * 2, y + 4, z - 2, 0xffffff);
      }
      sealBone(g, x, y, z, cfg.coat);
    });

    for (const front of [true, false]) {
      const prefix = 'leg_' + (front ? 'F' : 'B') + side;
      const pawName = 'paw_' + (front ? 'F' : 'B') + side;
      const hip = front ? [s * cfg.frontHip[0], cfg.frontHip[1], cfg.frontHip[2]] : [s * cfg.backHip[0], cfg.backHip[1], cfg.backHip[2]];
      const knee = front ? [s * cfg.frontKnee[0], cfg.frontKnee[1], cfg.frontKnee[2]] : [s * cfg.backKnee[0], cfg.backKnee[1], cfg.backKnee[2]];
      const paw = front ? [s * cfg.frontPaw[0], cfg.frontPaw[1], cfg.frontPaw[2]] : [s * cfg.backPaw[0], cfg.backPaw[1], cfg.backPaw[2]];
      const rUp = front ? cfg.limbR[0] : cfg.limbR[2];
      const rLo = front ? cfg.limbR[1] : cfg.limbR[3];

      bone(prefix + '_upper', front ? 'torso' : 'pelvis', hip, [24, 30, 26], [12, 20, 13], (g, x, y, z) => {
        strand(
          g,
          [
            [x, y, z],
            [x + (knee[0] - hip[0]), y + (knee[1] - hip[1]), z + (knee[2] - hip[2])],
          ],
          cfg.coat,
          rUp
        );
        g.ellipsoid(x, y - 2, z, rUp + 0.8, rUp + 1.2, rUp + 0.8, cfg.coat);
        sealBone(g, x, y, z, cfg.coat);
      });

      bone(prefix + '_lower', prefix + '_upper', knee, [22, 28, 24], [11, 20, 12], (g, x, y, z) => {
        strand(
          g,
          [
            [x, y, z],
            [x + (paw[0] - knee[0]), y + (paw[1] - knee[1]), z + (paw[2] - knee[2])],
          ],
          cfg.coatAlt,
          rLo
        );
        sealBone(g, x, y, z, cfg.coatAlt);
      });

      bone(pawName, prefix + '_lower', paw, [18, 14, 22], [9, 6, 8], (g, x, y, z) => {
        const footLen = !front && cfg.longHindFoot ? 6 : 3.2;
        g.ellipsoid(x, y, z + Math.round(footLen * 0.5), rLo + 0.8, 2.1, footLen, cfg.pawCol);
        sealBone(g, x, y, z, cfg.pawCol);
      });
    }
  }

  // 3-Segment Articulated Tail (`tail_0`, `tail_1`, `tail_2`)
  for (let tIdx = 0; tIdx < 3; tIdx += 1) {
    const seg = cfg.tailChain[tIdx];
    const [dx, dy, dz] = seg.delta;
    const tMat =
      cfg.variant === 'squirrel'
        ? tIdx === 1
          ? cfg.accent
          : cfg.coat
        : cfg.variant === 'hare'
          ? cfg.belly
          : cfg.variant === 'leopard_cat' && tIdx % 2 === 1
            ? cfg.coatAlt
            : cfg.coat;
    bone('tail_' + tIdx, tIdx === 0 ? 'pelvis' : 'tail_' + (tIdx - 1), seg.origin, [26, 30, 28], [13, 14, 14], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + dx, y + dy, z + dz]], tMat, seg.r);
      if (cfg.variant === 'leopard_cat') {
        g.ellipsoid(x + Math.round(dx * 0.6), y + Math.round(dy * 0.6), z + Math.round(dz * 0.6), seg.r + 0.4, seg.r + 0.4, 1.8, cfg.coatAlt);
      }
      sealBone(g, x, y, z, tMat);
    });
  }

  return complete();
}

/* ============================================================================
 * GROUP B: 6 ARTICULATED WOODLAND, PLAZA, SHORE & WETLAND AVIANS (`fly` clip)
 * ========================================================================== */

const AVIAN_PROFILES = Object.freeze({
  c10_amb_hollow_woodpecker: {
    vs: 0.0068,
    backMat: paint('feather', 0x272a30),
    breastMat: paint('feather', 0xebe8df),
    headMat: paint('feather', 0x25282e),
    wingInnerMat: paint('feather', 0x2d3038),
    wingOuterMat: paint('feather', 0xf2f0ea),
    accentMat: paint('silk', 0xd92626),
    beakCol: 0x242830,
    legCol: 0x4b4f57,
    pelvisOrigin: [0, 13, -4],
    torsoOrigin: [0, 19, 1],
    torsoR: [6, 7.5, 7],
    neck0Origin: [0, 25, 4],
    headOrigin: [0, 29, 5],
    headR: [4.8, 5, 5.2],
    beakLen: 8,
    wingSpan: [9, 8],
    wingLift: [3, -2],
    legHipY: 12,
    kneeY: 6,
    tailLen: 12,
    tailPitch: -6,
    variant: 'woodpecker',
  },

  c10_amb_woodland_pheasant: {
    vs: 0.0115,
    backMat: paint('scale', 0xb86f2c),
    breastMat: paint('feather', 0x994222),
    headMat: paint('feather', 0x1e5e47),
    wingInnerMat: paint('feather', 0xc78f3e),
    wingOuterMat: paint('feather', 0x6e4b2e),
    accentMat: paint('silk', 0xd42828),
    collarMat: paint('plaster', 0xf5f2ea),
    beakCol: 0xd9c27e,
    legCol: 0x6e665c,
    pelvisOrigin: [0, 16, -6],
    torsoOrigin: [0, 20, 4],
    torsoR: [7.5, 8, 10],
    neck0Origin: [0, 26, 11],
    headOrigin: [0, 32, 13],
    headR: [4.8, 5, 5.5],
    beakLen: 6,
    wingSpan: [10, 9],
    wingLift: [2, -2],
    legHipY: 14,
    kneeY: 7,
    tailLen: 18,
    tailPitch: 2,
    extraTailLen: 20,
    variant: 'pheasant',
  },

  c10_amb_plaza_white_doves: {
    vs: 0.0068,
    backMat: paint('feather', 0xe8edf4),
    breastMat: paint('feather', 0xf6f1e6),
    headMat: paint('feather', 0xf2eee6),
    wingInnerMat: paint('feather', 0xd5dee8),
    wingOuterMat: paint('feather', 0xb6c2d1),
    accentMat: paint('thatch', 0x4f8f3c),
    beakCol: 0xd98a6c,
    legCol: 0xd45b4a,
    pelvisOrigin: [0, 12, -5],
    torsoOrigin: [0, 16, 2],
    torsoR: [6.5, 7, 8.5],
    neck0Origin: [0, 22, 8],
    headOrigin: [0, 26, 10],
    headR: [4.8, 4.8, 5.2],
    beakLen: 5,
    wingSpan: [11, 11],
    wingLift: [6, 5],
    legHipY: 10,
    kneeY: 5,
    tailLen: 13,
    tailPitch: 2,
    variant: 'dove',
  },

  c10_amb_reef_white_seagull: {
    vs: 0.0095,
    backMat: paint('feather', 0x8b99ab),
    breastMat: paint('feather', 0xf5f8fc),
    headMat: paint('feather', 0xf2f6fa),
    wingInnerMat: paint('feather', 0x9aa7b8),
    wingOuterMat: paint('feather', 0x232830),
    accentMat: paint('glaze', 0xd93026),
    beakCol: 0xf0b22e,
    legCol: 0xe6a428,
    pelvisOrigin: [0, 15, -6],
    torsoOrigin: [0, 20, 3],
    torsoR: [7, 7.5, 10],
    neck0Origin: [0, 27, 10],
    headOrigin: [0, 33, 12],
    headR: [5.2, 5.2, 6],
    beakLen: 8,
    wingSpan: [13, 13],
    wingLift: [5, 3],
    legHipY: 13,
    kneeY: 6,
    tailLen: 12,
    tailPitch: 1,
    variant: 'seagull',
  },

  c10_amb_shoal_white_egret: {
    vs: 0.012,
    backMat: paint('feather', 0xedf2f7),
    breastMat: paint('feather', 0xf7f5ee),
    headMat: paint('feather', 0xf5f8fc),
    wingInnerMat: paint('feather', 0xdbe3ec),
    wingOuterMat: paint('feather', 0xc4cfdc),
    accentMat: paint('glaze', 0xe8a828),
    beakCol: 0xe8a828,
    legCol: 0x26292e,
    pelvisOrigin: [0, 28, -5],
    torsoOrigin: [0, 33, 3],
    torsoR: [6.5, 7, 9.5],
    neck0Origin: [0, 39, 9],
    sCurveNeckOrigin: [0, 48, 7],
    headOrigin: [0, 57, 11],
    headR: [4.5, 4.5, 5.2],
    beakLen: 12,
    wingSpan: [10, 9],
    wingLift: [2, -1],
    legHipY: 26,
    kneeY: 13,
    yellowToes: true,
    tailLen: 10,
    tailPitch: -2,
    variant: 'egret',
  },

  c10_amb_reed_green_mallard: {
    vs: 0.0095,
    backMat: paint('feather', 0x7d6d5f),
    breastMat: paint('feather', 0x8f4326),
    headMat: paint('feather', 0x186e49),
    wingInnerMat: paint('feather', 0x9aa2ad),
    wingOuterMat: paint('feather', 0x274f94),
    accentMat: paint('plaster', 0xf5f7fa),
    beakCol: 0xdfb834,
    legCol: 0xe37a27,
    pelvisOrigin: [0, 12, -7],
    torsoOrigin: [0, 15, 3],
    torsoR: [7.5, 7, 10.5],
    neck0Origin: [0, 21, 11],
    headOrigin: [0, 27, 13],
    headR: [5.2, 5.2, 5.8],
    beakLen: 7,
    flatBill: true,
    wingSpan: [11, 9],
    wingLift: [4, 3],
    legHipY: 10,
    kneeY: 5,
    tailLen: 11,
    tailPitch: 4,
    variant: 'mallard',
  },
});

function buildArticulatedAvian(id, ctx = {}) {
  const cfg = AVIAN_PROFILES[id];
  const { bone, complete } = rig(id, cfg.vs, 'avian', ctx);
  bone('root', null, [0, 0, 0]);

  const [trx, tryy, trz] = cfg.torsoR;

  // Pelvis & Torso
  bone('pelvis', 'root', cfg.pelvisOrigin, [26, 26, 28], [13, 13, 14], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx * 0.85, tryy * 0.85, trz * 0.8, (u, v, w) =>
      v < y ? cfg.breastMat(u, v, w) : cfg.backMat(u, v, w)
    );
    sealBone(g, x, y, z, cfg.backMat);
  });

  bone('torso', 'pelvis', cfg.torsoOrigin, [30, 30, 34], [15, 15, 17], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx, tryy, trz, (u, v, w) =>
      w > z + 2 || v < y - 1 ? cfg.breastMat(u, v, w) : cfg.backMat(u, v, w)
    );
    strand(
      g,
      [
        [x, y, z],
        [
          x + (cfg.pelvisOrigin[0] - cfg.torsoOrigin[0]),
          y + (cfg.pelvisOrigin[1] - cfg.torsoOrigin[1]),
          z + (cfg.pelvisOrigin[2] - cfg.torsoOrigin[2]),
        ],
      ],
      cfg.backMat,
      trx * 0.68
    );
    sealBone(g, x, y, z, cfg.breastMat);
  });

  // Neck (1 or 2 S-curved segments for egret)
  if (cfg.sCurveNeckOrigin) {
    const d0 = cfg.sCurveNeckOrigin.map((v, i) => v - cfg.neck0Origin[i]);
    const d1 = cfg.headOrigin.map((v, i) => v - cfg.sCurveNeckOrigin[i]);
    bone('neck_0', 'torso', cfg.neck0Origin, [20, 24, 22], [10, 6, 11], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + d0[0], y + d0[1], z + d0[2]]], cfg.headMat, 3);
      sealBone(g, x, y, z, cfg.headMat);
    });
    bone('neck_1', 'neck_0', cfg.sCurveNeckOrigin, [20, 24, 22], [10, 6, 11], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + d1[0], y + d1[1], z + d1[2]]], cfg.headMat, 2.6);
      sealBone(g, x, y, z, cfg.headMat);
    });
  } else {
    const dN = cfg.headOrigin.map((v, i) => v - cfg.neck0Origin[i]);
    bone('neck_0', 'torso', cfg.neck0Origin, [22, 24, 24], [11, 8, 12], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + dN[0], y + dN[1], z + dN[2]]], cfg.headMat, 3.6);
      if (cfg.variant === 'pheasant' || cfg.variant === 'mallard') {
        // Crisp snow-white neck collar ring!
        g.ellipsoid(x, y + 2, z + 1, 4.3, 1.5, 4.3, cfg.collarMat || cfg.accentMat);
      }
      sealBone(g, x, y, z, cfg.headMat);
    });
  }

  // Head + Upper Beak + Species Crest/Plumes/Olive Sprig
  const [hrx, hry, hrz] = cfg.headR;
  bone('head', cfg.sCurveNeckOrigin ? 'neck_1' : 'neck_0', cfg.headOrigin, [28, 30, 38], [14, 12, 12], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 2, hrx, hry, hrz, cfg.headMat);
    // Upper beak
    if (cfg.flatBill) {
      g.ellipsoid(x, y, z + Math.round(hrz) + 3, 3, 1.6, 4.5, cfg.beakCol);
    } else {
      strand(g, [[x, y, z + Math.round(hrz)], [x, y - (cfg.variant === 'seagull' ? 1 : 0), z + Math.round(hrz) + cfg.beakLen]], cfg.beakCol, 1.8);
      if (cfg.variant === 'egret') {
        g.box(x - 1, y - 1, z + Math.round(hrz) + cfg.beakLen - 2, x + 1, y + 1, z + Math.round(hrz) + cfg.beakLen, 0x1f2328);
      }
    }

    // Eyes & species head markings
    for (const s of [-1, 1]) {
      const ex = x + s * Math.max(2, Math.round(hrx - 1));
      g.ellipsoid(ex, y + 2, z + 3, 1.4, 1.5, 1.5, 0x181514);
      setC(g, ex + s, y + 3, z + 4, 0xffffff);
      if (cfg.variant === 'pheasant') {
        g.ellipsoid(ex, y + 1, z + 3, 1.8, 2.5, 2.5, cfg.accentMat);
      }
      if (cfg.variant === 'woodpecker') {
        strand(g, [[x + s * 3, y, z + 1], [x + s * 3, y + 2, z + 5]], cfg.breastMat, 1);
      }
    }
    if (cfg.variant === 'woodpecker') {
      // Bright crimson woodpecker crown crest!
      strand(g, [[x, y + 4, z + 3], [x, y + 8, z - 3]], cfg.accentMat, 2);
    } else if (cfg.variant === 'egret') {
      // Twin graceful white breeding head-plumes arcing backward
      for (const s of [-1, 1]) {
        strand(g, [[x + s, y + 4, z], [x + s * 2, y + 6, z - 6], [x + s * 2, y + 2, z - 11]], cfg.breastMat, 1);
      }
    } else if (cfg.variant === 'dove') {
      // Fresh green olive-branch peace sprig carried gently in the dove's beak!
      const bz = z + Math.round(hrz) + cfg.beakLen;
      strand(g, [[x - 6, y - 2, bz + 1], [x + 7, y + 1, bz + 2]], cfg.accentMat, 1);
      g.ellipsoid(x + 4, y + 2, bz + 2, 2.2, 1, 1.5, cfg.accentMat);
      g.ellipsoid(x - 4, y - 1, bz + 1, 2.2, 1, 1.5, cfg.accentMat);
    }
    sealBone(g, x, y, z, cfg.headMat);
  });

  // Lower mandible (`jaw`)
  bone('jaw', 'head', [0, cfg.headOrigin[1] - 2, cfg.headOrigin[2] + 4], [18, 14, 26], [9, 6, 6], (g, x, y, z) => {
    const jLen = Math.max(4, cfg.beakLen - 2);
    strand(g, [[x, y, z], [x, y, z + jLen]], cfg.beakCol, 1.5);
    if (cfg.variant === 'seagull') {
      // Classic red gonys spot near tip of lower yellow gull bill!
      g.box(x - 1, y - 1, z + jLen - 2, x + 1, y + 1, z + jLen, cfg.accentMat);
    }
    sealBone(g, x, y, z, cfg.beakCol);
  });

  // Inner & Outer Articulated Feathered Wings + Left/Right Legs
  const [spanIn, spanOut] = cfg.wingSpan;
  const [liftIn, liftOut] = cfg.wingLift;
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const inOrigin = [s * Math.max(4, Math.round(trx - 2)), cfg.torsoOrigin[1] + 2, cfg.torsoOrigin[2] + 2];
    const outOrigin = [inOrigin[0] + s * spanIn, inOrigin[1] + liftIn, inOrigin[2] - 2];

    bone(`wing_${side}_inner`, 'torso', inOrigin, [34, 28, 34], [17, 12, 20], (g, x, y, z) => {
      for (let i = 0; i <= spanIn; i += 1) {
        const t = i / spanIn;
        const wx = x + s * i;
        const wy = y + Math.round(liftIn * t);
        const wz = z - Math.round(2 * t);
        const chord = Math.round(8 + t * 4);
        const mat = cfg.variant === 'woodpecker' && i % 3 === 0 ? cfg.wingOuterMat : cfg.wingInnerMat;
        g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz + 1, mat);
      }
      sealBone(g, x, y, z, cfg.wingInnerMat);
    });

    bone(`wing_${side}_outer`, `wing_${side}_inner`, outOrigin, [36, 28, 36], [18, 12, 22], (g, x, y, z) => {
      for (let i = 0; i <= spanOut; i += 1) {
        const t = i / spanOut;
        const wx = x + s * i;
        const wy = y + Math.round(liftOut * t);
        const wz = z - Math.round(4 * t);
        const chord = Math.max(3, Math.round(11 * (1 - t * 0.65)));
        let mat = cfg.wingOuterMat;
        if (cfg.variant === 'woodpecker' && i % 3 === 1) mat = cfg.wingInnerMat;
        if (cfg.variant === 'mallard' && i > 2 && i < 7) mat = cfg.wingOuterMat; // blue speculum
        g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz, mat);
        if (cfg.variant === 'seagull' && i >= spanOut - 2) {
          setC(g, wx, wy + 1, wz - 2, 0xffffff);
        }
        if (cfg.variant === 'mallard' && (i === 2 || i === 7)) {
          g.box(wx, wy, wz - chord, wx, wy + 1, wz, cfg.accentMat);
        }
      }
      sealBone(g, x, y, z, cfg.wingOuterMat);
    });

    // Upper leg & lower tarsus/webbed-or-perching foot
    const lx = s * Math.max(3, Math.round(trx * 0.52));
    const hipOrigin = [lx, cfg.legHipY, cfg.pelvisOrigin[2] + 2];
    const kneeOrigin = [lx, cfg.kneeY, cfg.pelvisOrigin[2] + 1];

    bone(`leg_${side}_upper`, 'pelvis', hipOrigin, [16, 26, 18], [8, 18, 9], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y + (cfg.kneeY - cfg.legHipY), z - 1]], cfg.legCol, 2);
      g.ellipsoid(x, y - 1, z, 2.5, 3, 2.5, cfg.breastMat);
      sealBone(g, x, y, z, cfg.legCol);
    });

    bone(`leg_${side}_lower`, `leg_${side}_upper`, kneeOrigin, [18, 24, 22], [9, 18, 9], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y - (cfg.kneeY - 1), z + 1]], cfg.legCol, 1.6);
      const fy = y - (cfg.kneeY - 1);
      const footCol = cfg.yellowToes ? 0xe8b028 : cfg.legCol;
      for (const td of [-2, 0, 2]) {
        strand(g, [[x, fy, z + 1], [x + td, fy, z + 6]], footCol, 1);
      }
      strand(g, [[x, fy, z + 1], [x, fy, z - 3]], footCol, 1);
      sealBone(g, x, y, z, cfg.legCol);
    });
  }

  // Tail (`tail_0`, plus long barred `tail_1` on woodland pheasant)
  const tail0Origin = [0, cfg.pelvisOrigin[1] + 1, cfg.pelvisOrigin[2] - Math.round(trz * 0.6)];
  bone('tail_0', 'pelvis', tail0Origin, [28, 24, 38], [14, 12, 26], (g, x, y, z) => {
    for (let i = 0; i <= cfg.tailLen; i += 1) {
      const t = i / cfg.tailLen;
      const hw = cfg.variant === 'pheasant' ? Math.max(2, Math.round(4 - t * 1.5)) : Math.round(3 + t * 4);
      const ty = y + Math.round(cfg.tailPitch * t);
      const mat = cfg.variant === 'pheasant' && i % 3 === 0 ? cfg.wingOuterMat : cfg.backMat;
      g.box(x - hw, ty, z - i, x + hw, ty + 1, z - i, mat);
    }
    if (cfg.variant === 'mallard') {
      // Classic upturned black drake tail curl!
      strand(g, [[x, y + 3, z - cfg.tailLen + 2], [x, y + 6, z - cfg.tailLen + 4]], 0x1c2026, 1.5);
    }
    sealBone(g, x, y, z, cfg.backMat);
  });

  if (cfg.extraTailLen) {
    const t1Origin = [0, tail0Origin[1] + cfg.tailPitch, tail0Origin[2] - cfg.tailLen];
    bone('tail_1', 'tail_0', t1Origin, [20, 20, 38], [10, 10, 28], (g, x, y, z) => {
      for (let i = 0; i <= cfg.extraTailLen; i += 1) {
        const hw = Math.max(1, 3 - Math.floor((i / cfg.extraTailLen) * 2));
        const ty = y - Math.floor(i * 0.12);
        const mat = i % 3 === 0 ? 0x261d17 : cfg.wingInnerMat;
        g.box(x - hw, ty, z - i, x + hw, ty + 1, z - i, mat);
      }
      sealBone(g, x, y, z, cfg.wingInnerMat);
    });
  }

  return complete();
}


/* ============================================================================
 * W04 & W05 V3.2 4-Fold Winged Avians, Grounded Marmot & Motion Profiles
 * ========================================================================== */

const W04_PART1_MOTION_SPECS = Object.freeze({
  c10_amb_hollow_woodpecker: {
    segLens: [5, 5, 5, 5],
    wingLiftSteps: [1, 1, 0, -1],
    wingSweepBack: [0, 1, 1, 2],
    baseChord: 9,
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 3.45,
      sway: 0.036,
      lateral: 0.008,
      counter: 0.035,
      wingLag: 0.44,
      wingAsymmetry: 0.06,
      glideRatio: 0.24,
      tailLag: 0.42,
      crestLag: 0.16,
      curiosity: 0.38,
      breathHz: 1.05,
      breath: 0.003,
      idle: 'perch',
      windup: 0.18,
      strike: 0.1,
      recovery: 0.22,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'graze',
      'attack_bite', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_woodland_pheasant: {
    segLens: [6, 6, 5, 5],
    wingLiftSteps: [1, 1, 0, -1],
    wingSweepBack: [0, 1, 1, 2],
    baseChord: 10,
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.62,
      sway: 0.052,
      lateral: 0.013,
      counter: 0.048,
      wingLag: 0.46,
      wingAsymmetry: 0.07,
      glideRatio: 0.28,
      tailLag: 0.66,
      crestLag: 0.22,
      curiosity: 0.34,
      breathHz: 0.78,
      breath: 0.004,
      idle: 'forage',
      windup: 0.24,
      strike: 0.13,
      recovery: 0.3,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'land', 'backstep', 'graze',
      'attack_bite', 'attack_pounce', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_plaza_white_doves: {
    segLens: [6, 6, 6, 5],
    wingLiftSteps: [2, 2, 1, 1],
    wingSweepBack: [0, 1, 1, 2],
    baseChord: 10,
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.75,
      sway: 0.048,
      lateral: 0.011,
      counter: 0.045,
      wingLag: 0.48,
      wingAsymmetry: 0.05,
      glideRatio: 0.39,
      tailLag: 0.52,
      crestLag: 0.22,
      curiosity: 0.31,
      breathHz: 0.82,
      breath: 0.004,
      idle: 'forage',
      windup: 0.24,
      strike: 0.13,
      recovery: 0.3,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'land', 'backstep', 'graze',
      'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_reef_white_seagull: {
    segLens: [7, 7, 7, 6],
    wingLiftSteps: [2, 2, 1, 0],
    wingSweepBack: [0, 1, 2, 2],
    baseChord: 11,
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.15,
      sway: 0.056,
      lateral: 0.015,
      counter: 0.048,
      wingLag: 0.58,
      wingAsymmetry: 0.08,
      glideRatio: 0.68,
      tailLag: 0.58,
      crestLag: 0.26,
      curiosity: 0.27,
      breathHz: 0.62,
      breath: 0.005,
      idle: 'guard',
      windup: 0.3,
      strike: 0.15,
      recovery: 0.36,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'backstep', 'graze',
      'attack_bite', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_shoal_white_egret: {
    segLens: [6, 6, 6, 5],
    wingLiftSteps: [1, 1, 0, -1],
    wingSweepBack: [0, 1, 1, 2],
    baseChord: 11,
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.84,
      sway: 0.044,
      lateral: 0.012,
      counter: 0.056,
      wingLag: 0.6,
      wingAsymmetry: 0.06,
      glideRatio: 0.58,
      tailLag: 0.48,
      crestLag: 0.34,
      curiosity: 0.3,
      breathHz: 0.56,
      breath: 0.005,
      idle: 'guard',
      windup: 0.32,
      strike: 0.14,
      recovery: 0.38,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'land', 'backstep', 'graze',
      'attack_bite', 'attack_pounce', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c10_amb_reed_green_mallard: {
    segLens: [6, 6, 5, 5],
    wingLiftSteps: [2, 1, 1, 0],
    wingSweepBack: [0, 1, 1, 2],
    baseChord: 10,
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.38,
      sway: 0.072,
      lateral: 0.016,
      counter: 0.052,
      wingLag: 0.52,
      wingAsymmetry: 0.07,
      glideRatio: 0.38,
      tailLag: 0.55,
      crestLag: 0.28,
      curiosity: 0.24,
      breathHz: 0.6,
      breath: 0.005,
      idle: 'preen',
      windup: 0.3,
      strike: 0.16,
      recovery: 0.36,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'land', 'swim', 'dive', 'surface',
      'backstep', 'graze', 'attack_wing_gust', 'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
});

const W05_MARMOT_MOTION_SPEC = Object.freeze({
  motionProfile: Object.freeze({
    archetype: 'quadruped',
    strideHz: 2.58,
    sway: 0.05,
    lateral: 0.014,
    counter: 0.058,
    wingAsymmetry: 0.04,
    glideRatio: 0.08,
    wingLag: 0.4,
    tailLag: 0.62,
    crestLag: 0.21,
    curiosity: 0.43,
    breathHz: 0.88,
    breath: 0.004,
    idle: 'guard',
    windup: 0.25,
    strike: 0.14,
    recovery: 0.32,
  }),
  availableActions: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special',
    'prowl', 'backstep', 'graze', 'roar',
    'attack_bite', 'attack_pounce', 'attack_stomp', 'attack_tail_sweep',
    'hit_flinch', 'stagger', 'sleep', 'death',
  ]),
});

const W05_KOI_MOTION_SPEC = Object.freeze({
  motionProfile: Object.freeze({
    archetype: 'aquatic',
    strideHz: 1.42,
    sway: 0.068,
    lateral: 0.022,
    counter: 0.04,
    wingAsymmetry: 0.05,
    glideRatio: 0.52,
    wingLag: 0.46,
    tailLag: 0.74,
    crestLag: 0.2,
    curiosity: 0.18,
    breathHz: 0.64,
    breath: 0.005,
    idle: 'prowl',
    windup: 0.34,
    strike: 0.18,
    recovery: 0.42,
  }),
  availableActions: Object.freeze([
    'idle', 'walk', 'run', 'attack', 'special',
    'swim', 'dive', 'surface', 'bank',
    'attack_tail_sweep', 'attack_charge', 'attack_bite',
    'hit_flinch', 'stagger', 'sleep', 'death',
  ]),
});

function buildSlopeLittleMarmotW05(id, ctx = {}) {
  const vs = 0.009;
  const coat = paint('fur', 0x876748);
  const coatAlt = paint('fur', 0x57402c);
  const belly = paint('fur', 0xd9bc96);
  const incisorMat = paint('plaster', 0xf5efe4);
  const pawCol = 0x2e231a;
  const noseCol = 0x241a14;
  const eyeCol = 0x17120e;
  const palateCol = 0xd66876;
  const throatWallCol = 0x782834;
  const tongueCol = 0xf08a96;

  const { bone, complete } = rig(id, vs, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? W05_MARMOT_MOTION_SPEC.motionProfile,
    availableActions: ctx.availableActions ?? W05_MARMOT_MOTION_SPEC.availableActions,
  });

  bone('root', null, [0, 0, 0]);

  // Plump grounded alpine marmot hindquarters & chest in an alert 4-paw slope-lookout stance
  const pelvisOrigin = [0, 13, -10];
  const torsoOrigin = [0, 17, 3];
  const neck0Origin = [0, 23, 11];
  const neck1Origin = [0, 27, 13];
  const headOrigin = [0, 31, 15];

  bone('pelvis', 'root', pelvisOrigin, [30, 30, 30], [15, 14, 15], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 9.4, 8.8, 9.6, (u, v, w) => (v < y - 3.6 ? belly(u, v, w) : coat(u, v, w)));
    strand(g, [[x, y, z], [x, y + 3, z + 8]], coat, 7.2);
    sealBone(g, x, y, z, coat);
  });

  bone('torso', 'pelvis', torsoOrigin, [32, 32, 38], [16, 15, 19], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 8.8, 8.8, 10.2, (u, v, w) =>
      v < y - 3.2 && Math.abs(u - x) < 6.2 ? belly(u, v, w) : coat(u, v, w)
    );
    strand(g, [[x, y, z], [x, y - 4, z - 11]], (u, v, w) => (v < y - 4 ? belly(u, v, w) : coat(u, v, w)), 7.6);
    sealBone(g, x, y, z, coat);
  });

  bone('neck_0', 'torso', neck0Origin, [24, 24, 24], [12, 10, 10], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 5.8, 5.4, 5.4, coat);
    strand(g, [[x, y, z], [x, y + 4, z + 2]], coat, 5.4);
    strand(g, [[x, y - 1, z + 2], [x, y + 3, z + 4]], belly, 3.8);
    sealBone(g, x, y, z, coat);
  });

  bone('neck_1', 'neck_0', neck1Origin, [24, 24, 24], [12, 10, 10], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 5.4, 5.0, 5.0, coat);
    strand(g, [[x, y, z], [x, y + 4, z + 2]], coat, 5.0);
    strand(g, [[x, y - 1, z + 2], [x, y + 3, z + 4]], belly, 3.5);
    sealBone(g, x, y, z, coat);
  });

  // Marmot skull with cream cheeks, chisel incisors, recessed palate & closed throat wall
  bone('head', 'neck_1', headOrigin, [30, 30, 36], [15, 13, 12], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 3, 6.5, 5.8, 6.6, (u, v, w) =>
      v < y && Math.abs(u - x) > 2 ? belly(u, v, w) : coat(u, v, w)
    );
    g.ellipsoid(x, y - 0.5, z + 9, 4.4, 3.5, 4.4, belly);
    const noseZ = z + 13;
    g.ellipsoid(x, y + 0.5, noseZ, 2.2, 1.8, 1.8, noseCol);
    // Upper white chisel incisors, rose upper palate & closed pharyngeal back-wall
    g.box(x - 1, y - 3, noseZ - 1, x + 1, y - 1, noseZ - 1, incisorMat);
    g.box(x - 2, y - 2, z + 7, x + 2, y - 1, noseZ - 2, palateCol);
    g.box(x - 2, y - 3, z + 5, x + 2, y + 1, z + 6, throatWallCol);

    for (const s of [-1, 1]) {
      const ex = x + s * 5;
      g.ellipsoid(ex, y + 2, z + 5, 1.6, 1.8, 2.0, eyeCol);
      setC(g, ex + s, y + 3, z + 6, 0xffffff);
    }
    sealBone(g, x, y, z, coat);
  });

  // Lower jaw with overlapping pharyngeal hinge cuff, lower incisors & pink tongue
  bone('jaw', 'head', [0, headOrigin[1] - 3, headOrigin[2] + 5], [24, 18, 26], [12, 9, 7], (g, x, y, z) => {
    g.ellipsoid(x, y + 0.5, z, 2.6, 1.9, 2.2, throatWallCol);
    g.ellipsoid(x, y - 0.5, z + 3.5, 3.4, 1.9, 4.0, belly);
    g.box(x - 1, y, z + 2, x + 1, y + 1, z + 6, tongueCol);
    g.box(x - 1, y, z + 7, x + 1, y + 1, z + 7, incisorMat);
    sealBone(g, x, y, z, belly);
  });

  // Rounded alpine marmot ears & 4 grounded 3-segment limbs (footGap = 0 on all 4 paws)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('ear_' + side, 'head', [s * 5, headOrigin[1] + 4, headOrigin[2] + 1], [16, 18, 16], [8, 4, 8], (g, x, y, z) => {
      g.ellipsoid(x, y, z, 2.0, 2.0, 1.8, coat);
      strand(g, [[x, y, z], [x + s * 2, y + 3, z - 1]], coatAlt, 2.0);
      setC(g, x + s, y + 2, z, 0xd9bc96);
      sealBone(g, x, y, z, coat);
    });

    for (const front of [true, false]) {
      const prefix = 'leg_' + (front ? 'F' : 'B') + side;
      const pawName = 'paw_' + (front ? 'F' : 'B') + side;
      const hip = front ? [s * 6, 15, 8] : [s * 7, 12, -9];
      const knee = front ? [s * 6, 8, 10] : [s * 7, 6, -6];
      const paw = front ? [s * 6, 2, 12] : [s * 7, 2, -2];
      const rUp = front ? 3.3 : 3.9;
      const rLo = front ? 2.4 : 2.6;

      bone(prefix + '_upper', front ? 'torso' : 'pelvis', hip, [22, 26, 24], [11, 16, 12], (g, x, y, z) => {
        g.ellipsoid(x, y, z, rUp + 0.6, rUp + 0.8, rUp + 0.6, coat);
        strand(g, [[x, y, z], [x + (knee[0] - hip[0]), y + (knee[1] - hip[1]), z + (knee[2] - hip[2])]], coat, rUp);
        sealBone(g, x, y, z, coat);
      });

      bone(prefix + '_lower', prefix + '_upper', knee, [20, 24, 22], [10, 16, 11], (g, x, y, z) => {
        g.ellipsoid(x, y, z, rLo + 0.5, rLo + 0.5, rLo + 0.5, coatAlt);
        strand(g, [[x, y, z], [x + (paw[0] - knee[0]), y + (paw[1] - knee[1]), z + (paw[2] - knee[2])]], coatAlt, rLo);
        sealBone(g, x, y, z, coatAlt);
      });

      bone(pawName, prefix + '_lower', paw, [18, 14, 22], [9, 6, 8], (g, x, y, z) => {
        const footLen = front ? 3.4 : 4.2;
        g.ellipsoid(x, y + 0.5, z, rLo + 0.5, 2.0, 2.2, coatAlt);
        g.ellipsoid(x, y, z + 2, rLo + 0.8, 1.9, footLen, pawCol);
        // Exact integer y = 0 grounded plantar sole & digging claws (anchor y = 6 -> y - 2 = global 0)
        g.box(x - 2, y - 2, z - 1, x + 2, y - 1, z + (front ? 4 : 5), pawCol);
        sealBone(g, x, y, z, pawCol);
      });
    }
  }

  // 3-Segment bushy dark-tipped marmot tail held clear of ground plane
  const tailSegs = [
    { origin: [0, 13, -18], delta: [0, -2, -6], r: 3.8, mat: coat },
    { origin: [0, 11, -24], delta: [0, -1, -5], r: 3.5, mat: coat },
    { origin: [0, 10, -29], delta: [0, 0, -5], r: 2.9, mat: coatAlt },
  ];
  for (let tIdx = 0; tIdx < 3; tIdx += 1) {
    const seg = tailSegs[tIdx];
    const [dx, dy, dz] = seg.delta;
    bone('tail_' + tIdx, tIdx === 0 ? 'pelvis' : 'tail_' + (tIdx - 1), seg.origin, [22, 22, 24], [11, 11, 12], (g, x, y, z) => {
      g.ellipsoid(x, y, z, seg.r + 0.3, seg.r + 0.3, seg.r + 0.3, seg.mat);
      strand(g, [[x, y, z], [x + dx, y + dy, z + dz]], seg.mat, seg.r);
      sealBone(g, x, y, z, seg.mat);
    });
  }

  return complete();
}

function buildW04FourFoldAvian(id, ctx = {}) {
  const cfg = AVIAN_PROFILES[id];
  const w04 = W04_PART1_MOTION_SPECS[id];
  const palateCol = 0xd66876;
  const throatWallCol = 0x782834;
  const tongueCol = 0xf08a96;

  const { bone, complete } = rig(id, cfg.vs, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? w04.motionProfile,
    availableActions: ctx.availableActions ?? w04.availableActions,
  });
  bone('root', null, [0, 0, 0]);

  const [trx, tryy, trz] = cfg.torsoR;

  bone('pelvis', 'root', cfg.pelvisOrigin, [26, 26, 28], [13, 13, 14], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx * 0.85, tryy * 0.85, trz * 0.8, (u, v, w) =>
      v < y ? cfg.breastMat(u, v, w) : cfg.backMat(u, v, w)
    );
    sealBone(g, x, y, z, cfg.backMat);
  });

  bone('torso', 'pelvis', cfg.torsoOrigin, [30, 30, 34], [15, 15, 17], (g, x, y, z) => {
    g.ellipsoid(x, y, z, trx, tryy, trz, (u, v, w) =>
      w > z + 2 || v < y - 1 ? cfg.breastMat(u, v, w) : cfg.backMat(u, v, w)
    );
    strand(
      g,
      [
        [x, y, z],
        [
          x + (cfg.pelvisOrigin[0] - cfg.torsoOrigin[0]),
          y + (cfg.pelvisOrigin[1] - cfg.torsoOrigin[1]),
          z + (cfg.pelvisOrigin[2] - cfg.torsoOrigin[2]),
        ],
      ],
      cfg.backMat,
      trx * 0.68
    );
    sealBone(g, x, y, z, cfg.breastMat);
  });

  if (cfg.sCurveNeckOrigin) {
    const d0 = cfg.sCurveNeckOrigin.map((v, i) => v - cfg.neck0Origin[i]);
    const d1 = cfg.headOrigin.map((v, i) => v - cfg.sCurveNeckOrigin[i]);
    bone('neck_0', 'torso', cfg.neck0Origin, [20, 24, 22], [10, 6, 11], (g, x, y, z) => {
      g.ellipsoid(x, y, z, 3.2, 3.0, 3.2, cfg.headMat);
      strand(g, [[x, y, z], [x + d0[0], y + d0[1], z + d0[2]]], cfg.headMat, 3.0);
      sealBone(g, x, y, z, cfg.headMat);
    });
    bone('neck_1', 'neck_0', cfg.sCurveNeckOrigin, [20, 24, 22], [10, 6, 11], (g, x, y, z) => {
      g.ellipsoid(x, y, z, 2.9, 2.8, 2.9, cfg.headMat);
      strand(g, [[x, y, z], [x + d1[0], y + d1[1], z + d1[2]]], cfg.headMat, 2.6);
      sealBone(g, x, y, z, cfg.headMat);
    });
  } else {
    const dN = cfg.headOrigin.map((v, i) => v - cfg.neck0Origin[i]);
    bone('neck_0', 'torso', cfg.neck0Origin, [22, 24, 24], [11, 8, 12], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + dN[0], y + dN[1], z + dN[2]]], cfg.headMat, 3.6);
      if (cfg.variant === 'pheasant' || cfg.variant === 'mallard') {
        g.ellipsoid(x, y + 2, z + 1, 4.3, 1.5, 4.3, cfg.collarMat || cfg.accentMat);
      }
      sealBone(g, x, y, z, cfg.headMat);
    });
  }

  // Head + Upper Beak + Upper Palate + Closed Pharyngeal Throat Wall
  const [hrx, hry, hrz] = cfg.headR;
  bone('head', cfg.sCurveNeckOrigin ? 'neck_1' : 'neck_0', cfg.headOrigin, [28, 30, 38], [14, 12, 12], (g, x, y, z) => {
    g.ellipsoid(x, y + 1, z + 2, hrx, hry, hrz, cfg.headMat);
    const beakStartZ = z + Math.round(hrz);
    if (cfg.flatBill) {
      g.ellipsoid(x, y + 0.5, beakStartZ + 3, 3.1, 1.6, 4.5, cfg.beakCol);
      g.box(x - 1, y - 1, beakStartZ, x + 1, y, beakStartZ + 5, palateCol);
    } else {
      strand(
        g,
        [
          [x, y + 0.5, beakStartZ],
          [x, y - (cfg.variant === 'seagull' ? 0.5 : 0), beakStartZ + cfg.beakLen],
        ],
        cfg.beakCol,
        1.8
      );
      if (cfg.variant === 'egret') {
        g.box(x - 1, y - 1, beakStartZ + cfg.beakLen - 2, x + 1, y + 1, beakStartZ + cfg.beakLen, 0x1f2328);
      }
      g.box(x - 1, y - 1, beakStartZ, x + 1, y, beakStartZ + Math.max(2, cfg.beakLen - 3), palateCol);
    }
    g.box(x - 2, y - 2, beakStartZ - 2, x + 2, y + 1, beakStartZ - 1, throatWallCol);

    for (const s of [-1, 1]) {
      const ex = x + s * Math.max(2, Math.round(hrx - 1));
      if (cfg.variant === 'pheasant') {
        g.ellipsoid(ex, y + 1, z + 3, 1.8, 2.5, 2.5, cfg.accentMat);
      }
      g.ellipsoid(ex, y + 2, z + 3, 1.4, 1.5, 1.5, 0x181514);
      setC(g, ex + s, y + 3, z + 4, 0xffffff);
      if (cfg.variant === 'woodpecker') {
        strand(g, [[x + s * 3, y, z + 1], [x + s * 3, y + 2, z + 5]], cfg.breastMat, 1);
      }
    }
    if (cfg.variant === 'woodpecker') {
      strand(g, [[x, y + 4, z + 3], [x, y + 8, z - 3]], cfg.accentMat, 2);
    } else if (cfg.variant === 'egret') {
      for (const s of [-1, 1]) {
        strand(g, [[x + s, y + 4, z], [x + s * 2, y + 6, z - 6], [x + s * 2, y + 2, z - 11]], cfg.breastMat, 1);
      }
    } else if (cfg.variant === 'dove') {
      const bz = beakStartZ + cfg.beakLen;
      strand(g, [[x - 6, y - 2, bz + 1], [x + 7, y + 1, bz + 2]], cfg.accentMat, 1);
      g.ellipsoid(x + 4, y + 2, bz + 2, 2.2, 1, 1.5, cfg.accentMat);
      g.ellipsoid(x - 4, y - 1, bz + 1, 2.2, 1, 1.5, cfg.accentMat);
    }
    sealBone(g, x, y, z, cfg.headMat);
  });

  // Lower mandible jaw with overlapping hinge socket, rose tongue & closed gape root
  bone('jaw', 'head', [0, cfg.headOrigin[1] - 2, cfg.headOrigin[2] + 4], [20, 16, 26], [10, 7, 7], (g, x, y, z) => {
    const jLen = Math.max(4, cfg.beakLen - 2);
    g.ellipsoid(x, y + 0.5, z, 2.1, 1.7, 2.0, throatWallCol);
    if (cfg.flatBill) {
      g.ellipsoid(x, y, z + 3, 2.7, 1.2, 4.0, cfg.beakCol);
      g.box(x - 1, y + 1, z + 1, x + 1, y + 1, z + 5, tongueCol);
    } else {
      strand(g, [[x, y, z], [x, y, z + jLen]], cfg.beakCol, 1.5);
      g.box(x, y + 1, z + 1, x, y + 1, z + Math.max(2, jLen - 2), tongueCol);
    }
    if (cfg.variant === 'seagull') {
      g.box(x - 1, y - 1, z + jLen - 2, x + 1, y + 1, z + jLen, cfg.accentMat);
    }
    sealBone(g, x, y, z, cfg.beakCol);
  });

  // 4-Fold Articulated Wings (shoulder -> inner -> wrist -> tip) with overlapping joint cuffs
  const foldNames = ['shoulder', 'inner', 'wrist', 'tip'];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    let curOrigin = [
      s * Math.max(4, Math.round(trx - 2)),
      cfg.torsoOrigin[1] + 2,
      cfg.torsoOrigin[2] + 3,
    ];

    for (let f = 0; f < 4; f += 1) {
      const segLen = w04.segLens[f];
      const lift = w04.wingLiftSteps[f];
      const sweepZ = w04.wingSweepBack[f];
      const boneName = 'wing_' + side + '_' + foldNames[f];
      const parentName = f === 0 ? 'torso' : 'wing_' + side + '_' + foldNames[f - 1];
      const segOrigin = [...curOrigin];

      bone(boneName, parentName, segOrigin, [24, 22, 30], [12, 10, 18], (g, x, y, z) => {
        g.ellipsoid(x, y, z - 1, 2.2, 2.0, 2.6, f <= 1 ? cfg.wingInnerMat : cfg.wingOuterMat);
        for (let i = -1; i <= segLen; i += 1) {
          const u = Math.max(0, i) / segLen;
          const globalProgress = (f + u) / 4;
          const wx = x + s * i;
          const wy = y + Math.round(lift * u);
          const wz = z - Math.round(sweepZ * u);
          const chord = Math.max(4, Math.round(w04.baseChord * (1.05 - globalProgress * 0.52)));
          let panelMat = f <= 1 ? cfg.wingInnerMat : cfg.wingOuterMat;
          if (cfg.variant === 'woodpecker') {
            panelMat = (f + Math.abs(i)) % 2 === 0 ? cfg.wingInnerMat : cfg.wingOuterMat;
          } else if (cfg.variant === 'mallard') {
            panelMat = f === 1 || f === 2 ? cfg.wingOuterMat : cfg.wingInnerMat;
          } else if (cfg.variant === 'dove' || cfg.variant === 'egret') {
            panelMat = f === 0 ? cfg.backMat : f <= 2 ? cfg.wingInnerMat : cfg.wingOuterMat;
          } else if (cfg.variant === 'pheasant') {
            panelMat = f === 0 ? cfg.backMat : f >= 2 && Math.abs(i) % 2 === 0 ? cfg.wingOuterMat : cfg.wingInnerMat;
          }
          g.box(wx, wy - 1, wz - chord, wx, wy + 1, wz + 1, panelMat);
          if (cfg.variant === 'mallard' && (f === 1 || f === 2)) {
            g.box(wx, wy, wz - 1, wx, wy + 1, wz, cfg.accentMat);
            g.box(wx, wy, wz - chord, wx, wy + 1, wz - chord + 1, cfg.accentMat);
          }
          if (cfg.variant === 'seagull' && f === 3 && i >= segLen - 1) {
            g.box(wx, wy, wz - 3, wx, wy + 1, wz - 1, 0xffffff);
          }
        }
        sealBone(g, x, y, z, f <= 1 ? cfg.wingInnerMat : cfg.wingOuterMat);
      });

      curOrigin = [
        curOrigin[0] + s * segLen,
        curOrigin[1] + lift,
        curOrigin[2] - sweepZ,
      ];
    }

    const lx = s * Math.max(3, Math.round(trx * 0.52));
    const hipOrigin = [lx, cfg.legHipY, cfg.pelvisOrigin[2] + 2];
    const kneeOrigin = [lx, cfg.kneeY, cfg.pelvisOrigin[2] + 1];

    bone('leg_' + side + '_upper', 'pelvis', hipOrigin, [16, 26, 18], [8, 18, 9], (g, x, y, z) => {
      strand(g, [[x, y, z], [x, y + (cfg.kneeY - cfg.legHipY), z - 1]], cfg.legCol, 2);
      g.ellipsoid(x, y - 1, z, 2.5, 3, 2.5, cfg.breastMat);
      sealBone(g, x, y, z, cfg.legCol);
    });

    bone('leg_' + side + '_lower', 'leg_' + side + '_upper', kneeOrigin, [18, 24, 22], [9, 18, 9], (g, x, y, z) => {
      const groundY = y - cfg.kneeY;
      const footCol = cfg.yellowToes ? 0xe8b028 : cfg.legCol;
      g.box(x - 1, groundY + 1, z, x + 1, y, z + 1, cfg.legCol);
      for (const td of [-2, 0, 2]) {
        g.box(x + td, groundY, z + 1, x + td, groundY + 1, z + 6, footCol);
      }
      g.box(x, groundY, z - 3, x, groundY + 1, z + 1, footCol);
      if (cfg.variant === 'mallard' || cfg.variant === 'seagull') {
        g.box(x - 2, groundY, z + 2, x + 2, groundY, z + 5, footCol);
      }
      sealBone(g, x, y, z, cfg.legCol);
    });
  }

  const tail0Origin = [0, cfg.pelvisOrigin[1] + 1, cfg.pelvisOrigin[2] - Math.round(trz * 0.6)];
  bone('tail_0', 'pelvis', tail0Origin, [28, 24, 38], [14, 12, 26], (g, x, y, z) => {
    for (let i = 0; i <= cfg.tailLen; i += 1) {
      const t = i / cfg.tailLen;
      const hw = cfg.variant === 'pheasant' ? Math.max(2, Math.round(4 - t * 1.5)) : Math.round(3 + t * 4);
      const ty = y + Math.round(cfg.tailPitch * t);
      const mat = cfg.variant === 'pheasant' && i % 3 === 0 ? cfg.wingOuterMat : cfg.backMat;
      g.box(x - hw, ty, z - i, x + hw, ty + 1, z - i, mat);
    }
    if (cfg.variant === 'mallard') {
      strand(g, [[x, y + 3, z - cfg.tailLen + 2], [x, y + 6, z - cfg.tailLen + 4]], 0x1c2026, 1.5);
    }
    sealBone(g, x, y, z, cfg.backMat);
  });

  if (cfg.extraTailLen) {
    const t1Origin = [0, tail0Origin[1] + cfg.tailPitch, tail0Origin[2] - cfg.tailLen];
    bone('tail_1', 'tail_0', t1Origin, [20, 20, 38], [10, 10, 28], (g, x, y, z) => {
      g.ellipsoid(x, y + 0.5, z + 1, 2.4, 1.5, 2.2, cfg.backMat);
      for (let i = 0; i <= cfg.extraTailLen; i += 1) {
        const hw = Math.max(1, 3 - Math.floor((i / cfg.extraTailLen) * 2));
        const ty = y - Math.floor(i * 0.12);
        const mat = i % 3 === 0 ? 0x261d17 : cfg.wingInnerMat;
        g.box(x - hw, ty, z - i, x + hw, ty + 1, z - i, mat);
      }
      sealBone(g, x, y, z, cfg.wingInnerMat);
    });
  }

  return complete();
}

/* ============================================================================
 * GROUP C: TIDAL MUDFLAT RED-CLAW FIDDLER CRAB (`arachnid`, 23 nodes, `scuttle`)
 * ========================================================================== */

function buildRedclawFiddlerCrab(id, ctx = {}) {
  const vs = 0.0058;
  const carapaceTeal = paint('scale', 0x2f6b78);
  const carapaceMottle = paint('glaze', 0x4b949e);
  const bellySand = paint('plaster', 0xd6c7b0);
  const clawCrimson = paint('glaze', 0xd93223);
  const clawOrange = paint('glaze', 0xf26e3d);
  const clawIvory = paint('plaster', 0xf7f2e8);
  const legBrown = paint('scale', 0x7a4636);

  const { bone, complete } = rig(id, vs, 'arachnid', ctx, {
    solve(n, t, clip) {
      if (n.name === 'arm_L_upper') {
        n.rotation.z = clip === 'attack' ? -0.45 * Math.sin(5 * t) : 0.22 * Math.sin(3 * t);
        n.rotation.y = clip === 'scuttle' ? 0.28 * Math.cos(6 * t) : 0.12 * Math.sin(2 * t);
      } else if (n.name === 'claw_L_pincer') {
        n.rotation.z = clip === 'attack' ? 0.42 * Math.abs(Math.sin(5 * t)) : 0.14 * Math.sin(3 * t);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  // Trapezoidal tidal crab carapace (`body`)
  bone('body', 'root', [0, 10, 0], [38, 22, 30], [19, 10, 15], (g, x, y, z) => {
    for (let dz = -9; dz <= 9; dz += 1) {
      const halfW = Math.round(13 - ((9 - dz) / 18) * 3.5);
      g.box(x - halfW, y - 3, z + dz, x + halfW, y + 3, z + dz, dz % 3 === 0 ? carapaceMottle : carapaceTeal);
      g.box(x - halfW + 2, y - 5, z + dz, x + halfW - 2, y - 3, z + dz, bellySand);
    }
    g.ellipsoid(x, y + 2, z, 11, 4, 8, carapaceTeal);
    // Beaded front rostrum & mouthparts
    g.box(x - 5, y - 3, z + 9, x + 5, y, z + 11, legBrown);
    sealBone(g, x, y, z, carapaceTeal);
  });

  // Twin tall vertical matchstick eyestalks (`eye_L`, `eye_R`) rising high above carapace!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('eye_' + side, 'body', [s * 5, 13, 8], [14, 20, 14], [7, 3, 7], (g, x, y, z) => {
      strand(g, [[x, y, z], [x + s, y + 10, z + 1]], carapaceMottle, 1.55);
      // Pale orbital rim collar for high-contrast eyelid/blink delta
      g.ellipsoid(x + s, y + 11.2, z + 0.6, 2.75, 2.85, 2.35, 0xeadfce);
      // Larger deep-obsidian cornea dome for clear OPEN/HALF/CLOSED visibility
      g.ellipsoid(x + s, y + 11.3, z + 1.3, 2.45, 2.65, 2.2, 0x0e1014);
      setC(g, x + s, y + 12.2, z + 3.4, 0xffffff);
      setC(g, x + s + (s > 0 ? -1 : 1), y + 11.4, z + 3.2, 0xe8f4ff);
      sealBone(g, x, y, z, carapaceMottle);
    });
  }

  // Colossal Left Major Scarlet Fiddler Cheliped (`arm_L_upper` -> `arm_L_lower` -> `claw_L_pincer`)!
  // Raised proudly so total Y span reaches >= 30 cells!
  bone('arm_L_upper', 'body', [-12, 11, 6], [24, 24, 24], [14, 6, 10], (g, x, y, z) => {
    strand(g, [[x, y, z], [x - 7, y + 7, z + 6]], clawCrimson, 3.2);
    sealBone(g, x, y, z, clawCrimson);
  });

  bone('arm_L_lower', 'arm_L_upper', [-19, 18, 12], [34, 26, 30], [22, 10, 12], (g, x, y, z) => {
    // Broad sculpted palm manus + long curved porcelain-white lower fixed pollex finger
    g.ellipsoid(x + 4, y + 2, z + 3, 6, 5.5, 4.5, clawCrimson);
    g.ellipsoid(x + 9, y + 2, z + 5, 5, 4.5, 4, clawOrange);
    strand(g, [[x, y, z], [x + 5, y + 2, z + 3]], clawCrimson, 3);
    strand(g, [[x + 12, y - 1, z + 6], [x + 21, y - 2, z + 7], [x + 27, y + 1, z + 6]], clawIvory, 2.2);
    for (const tx of [16, 20, 24]) {
      setC(g, x + tx, y + 1, z + 6, 0xffffff);
    }
    sealBone(g, x, y, z, clawCrimson);
  });

  bone('claw_L_pincer', 'arm_L_lower', [-8, 23, 17], [30, 20, 20], [6, 6, 10], (g, x, y, z) => {
    // Arched upper movable dactyl finger arcing to y=30+ over the lower finger!
    strand(g, [[x, y, z], [x + 9, y + 5, z + 1], [x + 18, y + 1, z + 1]], clawIvory, 2.1);
    g.ellipsoid(x + 3, y + 2, z, 3, 2.5, 2.5, clawOrange);
    sealBone(g, x, y, z, clawOrange);
  });

  // Right Minor Feeding Cheliped (`arm_R_upper` -> `arm_R_lower`)
  bone('arm_R_upper', 'body', [12, 10, 6], [18, 18, 20], [6, 8, 8], (g, x, y, z) => {
    strand(g, [[x, y, z], [x + 5, y - 1, z + 6]], clawOrange, 2);
    sealBone(g, x, y, z, clawOrange);
  });

  bone('arm_R_lower', 'arm_R_upper', [17, 9, 12], [18, 16, 20], [6, 8, 6], (g, x, y, z) => {
    strand(g, [[x, y, z], [x - 3, y - 3, z + 6]], clawOrange, 2);
    strand(g, [[x - 3, y - 2, z + 6], [x - 6, y - 3, z + 8]], clawIvory, 1.3);
    sealBone(g, x, y, z, clawOrange);
  });

  // 8 Articulated Sideways Walking Legs (4 left + 4 right, 7 two-segment + 2 rear -> 23 total nodes >= 18!)
  const legZOffsets = [4, 0, -4, -8];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const lz = legZOffsets[k];
      const hip = [s * 12, 9, lz];
      const knee = [s * (19 - k), 12 - (k % 2), lz - k];
      const tip = [s * (22 - k), 1, lz - k * 2];
      const legKey = `leg_${side}${k + 1}`;

      bone(`${legKey}_upper`, 'body', hip, [20, 18, 18], [10, 8, 9], (g, x, y, z) => {
        strand(g, [[x, y, z], [x + (knee[0] - hip[0]), y + (knee[1] - hip[1]), z + (knee[2] - hip[2])]], legBrown, 1.9);
        sealBone(g, x, y, z, legBrown);
      });

      bone(`${legKey}_lower`, `${legKey}_upper`, knee, [18, 22, 18], [9, 16, 9], (g, x, y, z) => {
        strand(g, [[x, y, z], [x + (tip[0] - knee[0]), y + (tip[1] - knee[1]), z + (tip[2] - knee[2])]], legBrown, 1.6);
        g.box(x + (tip[0] - knee[0]) - 1, y + (tip[1] - knee[1]), z + (tip[2] - knee[2]) - 1, x + (tip[0] - knee[0]), y + (tip[1] - knee[1]) + 1, z + (tip[2] - knee[2]), carapaceTeal);
        sealBone(g, x, y, z, legBrown);
      });
    }
  }

  return complete();
}

/* ============================================================================
 * GROUP D: STREAM TANCHO SANKE KOI (serpentine_aquatic, continuous loft, D)
 * ========================================================================== */

const KOI_BODY_PROFILE = axialProfile([
  [-24, 13, 2.8, 5.8],
  [-16, 13, 4.3, 6.6],
  [-8, 13, 6.0, 7.6],
  [2, 13, 7.6, 8.5],
  [10, 13, 8.6, 9.1],
  [18, 13, 7.6, 7.8],
  [24, 13, 5.8, 6.2],
  [29, 13, 4.0, 4.4],
  [31, 13, 2.8, 3.2],
]);

function buildStreamRedKoi(id, ctx = {}) {
  const vs = 0.0075;
  const koiWhite = paint('scale', 0xf4f0e8);
  const koiPearl = paint('glaze', 0xdce4eb);
  const koiHiRed = paint('scale', 0xe03b22);
  const koiTancho = paint('glaze', 0xd6241a);
  const koiOrange = paint('glaze', 0xf27927);
  const koiSumi = paint('scale', 0x242830);
  const finSilk = paint('silk', 0xf7f4ee);
  const palateCol = 0xd66876;
  const throatWallCol = 0x782834;
  const tongueCol = 0xf08a96;

  const { bone, complete } = rig(id, vs, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? W05_KOI_MOTION_SPEC.motionProfile,
    availableActions: ctx.availableActions ?? W05_KOI_MOTION_SPEC.availableActions,
    solve(n, t, clip) {
      const rate = clip === 'run' ? 7 : clip === 'swim' ? 5.5 : 3;
      const amp = clip === 'idle' ? 0.14 : 0.34;
      if (n.name === 'fin_L' || n.name === 'fin_R') {
        n.rotation.z = n.side * (0.18 + amp * Math.sin(t * rate + n.side));
        n.rotation.y = n.side * 0.15 * Math.cos(t * rate);
      } else if (n.name === 'fin_pelvic_L' || n.name === 'fin_pelvic_R') {
        n.rotation.z = n.side * (0.12 + amp * 0.55 * Math.sin(t * rate + 1.2));
      } else if (n.name === 'fin_dorsal') {
        n.rotation.z = 0.16 * Math.sin(t * rate - 0.5);
      }
    },
  });

  bone('root', null, [0, 0, 0]);

  function koiSkin(wx, wy, wz, vNorm) {
    if (vNorm < -0.35) return koiPearl(wx, wy, wz);
    // Rounded vermilion Tancho crown spot embedded seamlessly on dorsal forehead
    if (wz >= 22 && wz <= 27 && wy >= 16 && Math.abs(wx) <= 3.2) return koiTancho(wx, wy, wz);
    // Sanke vermilion & sumi ink dorsal clouds across continuous body loft
    if (wz >= 6 && wz <= 15 && wy >= 16 && wx >= -5 && wx <= 4) return koiHiRed(wx, wy, wz);
    if (wz >= 11 && wz <= 16 && wy >= 16 && wx >= 1 && wx <= 6) return koiSumi(wx, wy, wz);
    if (wz >= -6 && wz <= 3 && wy >= 14 && wx <= 3) return koiHiRed(wx, wy, wz);
    if (wz >= -7 && wz <= -2 && wy >= 13 && wx >= 2) return koiSumi(wx, wy, wz);
    if (wz >= -15 && wz <= -9 && wy >= 15) return koiOrange(wx, wy, wz);
    if (wz <= -19 && wy >= 14) return koiHiRed(wx, wy, wz);
    return koiWhite(wx, wy, wz);
  }

  function loftAxialSliceRange(g, pivot, anchor, wzStart, wzEnd, filterFn) {
    for (let wz = wzStart; wz <= wzEnd; wz += 1) {
      const [cy, rx, ry] = KOI_BODY_PROFILE(wz);
      const maxDx = Math.floor(rx);
      for (let wx = -maxDx; wx <= maxDx; wx += 1) {
        const dy = ry * Math.sqrt(Math.max(0, 1 - (wx / Math.max(0.8, rx)) ** 2));
        const yLo = Math.ceil(cy - dy);
        const yHi = Math.floor(cy + dy);
        for (let wy = yLo; wy <= yHi; wy += 1) {
          const col = filterFn
            ? filterFn(wx, wy, wz, cy, rx, ry, yLo, yHi)
            : koiSkin(wx, wy, wz, (wy - cy) / ry);
          if (col != null) {
            setC(g, anchor[0] + (wx - pivot[0]), anchor[1] + (wy - pivot[1]), anchor[2] + (wz - pivot[2]), col);
          }
        }
      }
    }
  }

  // Torso (anterior continuous koi body loft, wz = 2..19)
  const torsoPivot = [0, 13, 10];
  const torsoAnchor = [12, 13, 10];
  bone('torso', 'root', torsoPivot, [25, 27, 24], torsoAnchor, (g, x, y, z) => {
    loftAxialSliceRange(g, torsoPivot, torsoAnchor, 2, 19);
    sealBone(g, x, y, z, koiWhite);
  });

  // Head + embedded Tancho crown spot + recessed coral palate + closed pharyngeal back-wall + lateral barbels
  const headPivot = [0, 13, 19];
  const headAnchor = [12, 13, 4];
  bone('head', 'torso', headPivot, [25, 27, 20], headAnchor, (g, x, y, z) => {
    const putW = (wx, wy, wz, mat) =>
      setC(g, headAnchor[0] + (wx - headPivot[0]), headAnchor[1] + (wy - headPivot[1]), headAnchor[2] + (wz - headPivot[2]), mat);

    loftAxialSliceRange(g, headPivot, headAnchor, 18, 31, (wx, wy, wz, cy, rx, ry) => {
      if (wz >= 22 && wz <= 30 && wy < 12) return null;
      if (wz >= 22 && wz <= 23 && Math.abs(wx) <= 2 && wy >= 12 && wy <= 15) return throatWallCol;
      if (wz >= 24 && wz <= 29 && Math.abs(wx) <= 2 && wy === 12) return palateCol;
      return koiSkin(wx, wy, wz, (wy - cy) / ry);
    });

    for (const s of [-1, 1]) {
      putW(s * 6, 15, 24, 0x17191c);
      putW(s * 6, 14, 24, 0x17191c);
      putW(s * 5, 15, 25, 0x17191c);
      putW(s * 6, 15, 25, 0xffffff);
      // Lateral sensory koi barbels sweeping outward in +-X within the axial vertical envelope
      putW(s * 4, 12, 28, koiOrange);
      putW(s * 5, 12, 29, koiOrange);
      putW(s * 6, 11, 29, koiOrange);
    }
    sealBone(g, x, y, z, koiWhite);
  });

  // Articulated lower mouth mandible (jaw) with overlapping pharyngeal hinge, pink tongue & clean lip seam
  const jawPivot = [0, 11, 22];
  const jawAnchor = [10, 8, 3];
  bone('jaw', 'head', jawPivot, [21, 16, 16], jawAnchor, (g, x, y, z) => {
    loftAxialSliceRange(g, jawPivot, jawAnchor, 21, 30, (wx, wy, wz) => {
      if (wy > 11) return null;
      if (wz <= 22 && Math.abs(wx) <= 2 && wy >= 10) return throatWallCol;
      if (wz >= 24 && wz <= 28 && Math.abs(wx) <= 1 && wy === 11) return tongueCol;
      return koiPearl(wx, wy, wz);
    });
    sealBone(g, x, y, z, koiPearl);
  });

  // Tall flowing dorsal sail fin (fin_dorsal, non-axial) rising so Y span reaches >= 33
  bone('fin_dorsal', 'torso', [0, 21, 9], [12, 22, 30], [6, 4, 18], (g, x, y, z) => {
    for (let i = 0; i <= 18; i += 1) {
      const h = Math.max(3, Math.round(11 - i * 0.35 + Math.sin(i * 0.5) * 1.4));
      g.box(x, y - 1, z - i + 3, x + (i < 4 ? 1 : 0), y + h, z - i + 3, i % 4 === 0 ? koiOrange : finSilk);
    }
    sealBone(g, x, y, z, finSilk);
  });

  // Wide sweeping white-edged pectoral fins (fin_L, fin_R) grounded gently at exact integer y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('fin_' + side, 'torso', [s * 7, 7, 13], [26, 18, 24], [13, 10, 12], (g, x, y, z) => {
      for (let i = 0; i <= 10; i += 1) {
        const chord = Math.round(4 + Math.sin((i / 10) * Math.PI) * 5);
        const drop = Math.min(6, Math.floor(i * 0.65));
        const fy = y - drop;
        const mat = i >= 8 ? finSilk : i <= 3 ? koiOrange : koiPearl;
        g.box(x + s * i, fy - 1, z - chord, x + s * i, fy, z + 2, mat);
      }
      sealBone(g, x, y, z, koiOrange);
    });
  }

  // Mid & Posterior Continuous Body Segments (segment_0, segment_1) with 2-cell joint overlap
  const seg0Pivot = [0, 13, 2];
  const seg0Anchor = [10, 13, 12];
  bone('segment_0', 'torso', seg0Pivot, [21, 25, 18], seg0Anchor, (g, x, y, z) => {
    loftAxialSliceRange(g, seg0Pivot, seg0Anchor, -8, 3);
    sealBone(g, x, y, z, koiWhite);
  });

  // Paired non-axial ventral pelvic fins (fin_pelvic_L/R) sweeping down to exact integer y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('fin_pelvic_' + side, 'segment_0', [s * 4, 6, -2], [16, 14, 16], [8, 8, 8], (g, x, y, z) => {
      for (let i = 0; i <= 5; i += 1) {
        const fy = y - Math.min(5, i + 1);
        g.box(x + s * Math.round(i * 0.8), fy - 1, z - i - 2, x + s * Math.round(i * 0.8), fy, z - i + 1, i >= 4 ? finSilk : koiOrange);
      }
      sealBone(g, x, y, z, koiOrange);
    });
  }

  const seg1Pivot = [0, 13, -8];
  const seg1Anchor = [9, 13, 11];
  bone('segment_1', 'segment_0', seg1Pivot, [19, 23, 16], seg1Anchor, (g, x, y, z) => {
    loftAxialSliceRange(g, seg1Pivot, seg1Anchor, -16, -7);
    sealBone(g, x, y, z, koiWhite);
  });

  // Laterally compressed caudal peduncle (tail_0, wz = -24..-15)
  const tail0Pivot = [0, 13, -16];
  const tail0Anchor = [8, 13, 11];
  bone('tail_0', 'segment_1', tail0Pivot, [17, 21, 16], tail0Anchor, (g, x, y, z) => {
    loftAxialSliceRange(g, tail0Pivot, tail0Anchor, -24, -15);
    sealBone(g, x, y, z, koiWhite);
  });

  // Forked 3D billowing fan tail (tail_1, wz = -38..-22) keeping unimodal axial height (0 pinches!)
  bone('tail_1', 'tail_0', [0, 13, -23], [22, 22, 24], [11, 11, 19], (g, x, y, z) => {
    for (let i = -1; i <= 15; i += 1) {
      const p = Math.max(0, i);
      const halfH = p <= 8 ? 5 : Math.max(3, 5 - Math.floor((p - 8) * 0.35));
      const notch = p >= 7 ? Math.min(halfH - 2, Math.floor((p - 5) * 0.35)) : 0;
      const waveX = Math.round(Math.sin(p * 0.28) * 1.4);
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        if (Math.abs(dy) < notch) continue;
        const flare = Math.round((p / 15) * 4.2 * (Math.abs(dy) / Math.max(1, halfH)));
        const mat = Math.abs(dy) >= halfH - 1 || p >= 13 ? finSilk : (Math.abs(dy) + p) % 4 === 0 ? koiOrange : koiPearl;
        g.box(x + waveX - flare, y + dy, z - i, x + waveX + flare, y + dy, z - i, mat);
      }
    }
    sealBone(g, x, y, z, koiPearl);
  });

  return complete();
}

/* ============================================================================
 * PART 1 WILDLIFE REGISTRY & UPGRADER (15 Species; Sika Deer Strict No-Op!)
 * ========================================================================== */

const PART1_WILDLIFE_SPECS = Object.freeze({
  c10_amb_redtail_squirrel: {
    vs: 0.0065,
    build: buildArticulatedQuadruped,
    span: [21, 45, 52],
  },
  c10_amb_thicket_grey_hare: {
    vs: 0.009,
    build: buildArticulatedQuadruped,
    span: [25, 52, 57],
  },
  c10_amb_meadow_hedgehog: {
    vs: 0.0055,
    build: buildArticulatedQuadruped,
    span: [23, 28, 57],
  },
  c10_amb_striped_leopard_cat: {
    vs: 0.0105,
    build: buildArticulatedQuadruped,
    span: [21, 41, 86],
  },
  c10_amb_broadleaf_wild_boar: {
    vs: 0.018,
    build: buildArticulatedQuadruped,
    span: [27, 46, 89],
  },
  c10_amb_yellowbelly_weasel: {
    vs: 0.0062,
    build: buildArticulatedQuadruped,
    span: [17, 37, 72],
  },
  c10_amb_hollow_woodpecker: {
    vs: 0.0068,
    build: buildW04FourFoldAvian,
    span: [49, 40, 40],
    motionProfile: W04_PART1_MOTION_SPECS.c10_amb_hollow_woodpecker.motionProfile,
    availableActions: W04_PART1_MOTION_SPECS.c10_amb_hollow_woodpecker.availableActions,
  },
  c10_amb_woodland_pheasant: {
    vs: 0.0115,
    build: buildW04FourFoldAvian,
    span: [57, 39, 77],
    motionProfile: W04_PART1_MOTION_SPECS.c10_amb_woodland_pheasant.motionProfile,
    availableActions: W04_PART1_MOTION_SPECS.c10_amb_woodland_pheasant.availableActions,
  },
  c10_amb_slope_little_marmot: {
    vs: 0.009,
    build: buildSlopeLittleMarmotW05,
    span: [23, 41, 66],
    motionProfile: W05_MARMOT_MOTION_SPEC.motionProfile,
    availableActions: W05_MARMOT_MOTION_SPEC.availableActions,
  },
  c10_amb_plaza_white_doves: {
    vs: 0.0068,
    build: buildW04FourFoldAvian,
    span: [57, 32, 47],
    motionProfile: W04_PART1_MOTION_SPECS.c10_amb_plaza_white_doves.motionProfile,
    availableActions: W04_PART1_MOTION_SPECS.c10_amb_plaza_white_doves.availableActions,
  },
  c10_amb_reef_white_seagull: {
    vs: 0.0095,
    build: buildW04FourFoldAvian,
    span: [65, 40, 52],
    motionProfile: W04_PART1_MOTION_SPECS.c10_amb_reef_white_seagull.motionProfile,
    availableActions: W04_PART1_MOTION_SPECS.c10_amb_reef_white_seagull.availableActions,
  },
  c10_amb_redclaw_fiddler_crab: {
    vs: 0.0058,
    build: buildRedclawFiddlerCrab,
    span: [47, 31, 37],
  },
  c10_amb_shoal_white_egret: {
    vs: 0.012,
    build: buildW04FourFoldAvian,
    span: [57, 65, 51],
    motionProfile: W04_PART1_MOTION_SPECS.c10_amb_shoal_white_egret.motionProfile,
    availableActions: W04_PART1_MOTION_SPECS.c10_amb_shoal_white_egret.availableActions,
  },
  c10_amb_reed_green_mallard: {
    vs: 0.0095,
    build: buildW04FourFoldAvian,
    span: [57, 34, 51],
    motionProfile: W04_PART1_MOTION_SPECS.c10_amb_reed_green_mallard.motionProfile,
    availableActions: W04_PART1_MOTION_SPECS.c10_amb_reed_green_mallard.availableActions,
  },
  c10_amb_stream_red_koi: {
    vs: 0.0075,
    build: buildStreamRedKoi,
    span: [35, 33, 70],
    motionProfile: W05_KOI_MOTION_SPEC.motionProfile,
    availableActions: W05_KOI_MOTION_SPEC.availableActions,
  },
});

export function upgradePart1AmbientWildlifeEntry(entry) {
  if (!entry || entry.id === GOLDEN_SIKA_DEER_ID) {
    return entry;
  }
  const cfg = PART1_WILDLIFE_SPECS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.motionProfile) overrides.motionProfile = cfg.motionProfile;
  if (cfg.availableActions) overrides.availableActions = cfg.availableActions;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
}

export const PART1_WILDLIFE_UPGRADED_IDS = Object.freeze(Object.keys(PART1_WILDLIFE_SPECS));
