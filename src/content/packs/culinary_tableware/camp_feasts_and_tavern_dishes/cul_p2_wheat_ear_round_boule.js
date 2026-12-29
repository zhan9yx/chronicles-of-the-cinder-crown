/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_wheat_ear_round_boule.js
 * Wheat-Ear Round Boule: turned maple breadboard grounded at gy = 0 with a tucked linen
 * napkin corner; plump crusty golden-chestnut artisanal country sourdough boule with scored
 * wheat-ear leaf slashes dusted in ivory flour, two freshly cut thick slices revealing porous
 * cream crumb, a small ceramic dish of whipped salted butter with a wooden butter knife, and
 * two golden dried wheat stalks resting beside it.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_wheat_ear_round_boule';

export const spec = Object.freeze({
  id: entryId,
  name: '麦穗花纹圆面包',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 4, style: 'bread_board' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.13, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.13, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 67) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildBreadboardAndNapkin(g, cx, cz) {
  const maple = paint('timber', 0xb8844c);
  const darkMaple = paint('timber', 0x8f5f30);

  // Tucked woven linen napkin corner peeking out at front-left (gy = 0..1)
  for (let z = 27; z <= 45; z += 1) {
    for (let x = 3; x <= 23; x += 1) {
      if (x + z < 41 || x - z > -9) continue;
      const stripe = (x + z) % 9 === 0 || (x + z) % 9 === 1;
      const weave = (x + z) % 2 === 0;
      const col = stripe ? (weave ? 0x4f647a : 0x62788f) : weave ? 0xe6dcc8 : 0xd9cbb2;
      g.set(x, 0, z, col, 'fabric');
      if (x <= 8 || z >= 42) {
        g.set(x, 1, z, col, 'fabric');
      }
    }
  }

  // Strictly flat grounded round turned maple breadboard (gy = 0..3, bufMinY = 0)
  lathe(g, cx, cz, [[0, 20.6], [1, 21.2], [2, 21.2], [3, 20.8]], maple, 'timber');

  // Carved crumb groove & dark bevel edge on board top (y = 3)
  for (let z = cz - 22; z <= cz + 22; z += 1) {
    for (let x = cx - 22; x <= cx + 22; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= 18.4 && r <= 19.3) {
        g.set(x, 3, z, darkMaple(x, 3, z), 'timber');
      } else if (r > 20.2 && r <= 21.0) {
        g.set(x, 3, z, darkMaple(x, 3, z), 'timber');
      }
    }
  }

  // Short rounded paddle handle extending along +X (x = 45..52, z = 19..27, y = 1..3)
  g.box(44, 1, 19, 51, 3, 27, maple, 'timber');
  g.ellipsoid(50.5, 2, 23, 2.2, 1.3, 3.8, maple, 'timber');
  // Hanging hole through paddle handle
  g.clearBox(49, 1, 22, 50, 3, 24);
}

function buildSourdoughBoule(g, isLod1) {
  const bx = 21;
  const bz = 22;
  const rx = 14.5;
  const ry = 12.2;
  const rz = 13.8;

  for (let y = 4; y <= 18; y += 1) {
    for (let z = Math.floor(bz - rz); z <= Math.ceil(bz + rz); z += 1) {
      for (let x = Math.floor(bx - rx); x <= Math.ceil(bx + rx); x += 1) {
        const dx = (x - bx) / rx;
        const dy = (y - 5.5) / ry;
        const dz = (z - bz) / rz;
        if (dx * dx + dy * dy + dz * dz > 1.0) continue;

        // Clean angled slice plane on front-right cheek revealing open porous crumb
        const cutDist = (x - bx) * 0.92 + (z - bz) * 0.38;
        if (cutDist > 9.4) continue;

        const h = hash01(x, y, z, 31);

        // Exposed sliced crumb face
        if (cutDist > 8.3 && y >= 5 && dy < 0.88) {
          const isPore = !isLod1 && h > 0.77;
          const col = isPore
            ? (h > 0.89 ? 0xb5986b : 0xc9ae82)
            : h > 0.45 ? 0xf2e6cc : 0xe5d3ae;
          g.set(x, y, z, col, 1);
          continue;
        }

        // Top wheat-ear score pattern (curving stalk + angled leaf slashes)
        const u = (x - bx) * 0.72 - (z - bz) * 0.68;
        const v = (x - bx) * 0.68 + (z - bz) * 0.72;
        const stalkDist = Math.abs(v - Math.sin(u * 0.22) * 1.4);
        const leafPhase = Math.sin(u * 1.15 - Math.abs(v) * 0.85);
        const onCrown = y >= 13 && Math.hypot(x - bx, z - bz) <= 11.2;
        const inWheatSlash =
          onCrown &&
          ((stalkDist < 0.7 && Math.abs(u) < 8.5) ||
            (Math.abs(v) >= 1.2 && Math.abs(v) <= 6.2 && Math.abs(u) < 7.8 && leafPhase > 0.66));
        const inScoreEar =
          onCrown &&
          Math.abs(v) >= 1.0 &&
          Math.abs(v) <= 6.6 &&
          Math.abs(u) < 8.2 &&
          leafPhase > 0.42 &&
          leafPhase <= 0.66;

        let col = 0x995321;
        if (inWheatSlash) {
          col = h > 0.45 ? 0xebd094 : 0xd9ad62;
        } else if (inScoreEar) {
          col = 0x57260d;
        } else if (y >= 12 && !inWheatSlash && (h > 0.74 || (y >= 15 && stalkDist > 2.2 && h > 0.52))) {
          // Rustic ivory baker's flour dusting around the wheat-ear scores
          col = h > 0.85 ? 0xf5efe0 : 0xe8dec6;
        } else if (y <= 6) {
          col = 0x733a16;
        } else if (h > 0.65) {
          col = 0xad622a;
        } else if (h < 0.24) {
          col = 0x783a15;
        }

        g.set(x, y, z, col, 1);

        // Fine flour dust flecks on top crust (LOD0 only)
        if (!isLod1 && y >= 15 && !inWheatSlash && h > 0.92 && Math.hypot(x - bx, z - bz) < 9.5) {
          g.set(x, Math.min(18, y + 1), z, 0xf7f2e6, 1);
        }
      }
    }
  }
}

function buildCutSlices(g, isLod1) {
  // Two freshly cut thick artisanal slices leaning against the cut face
  const slices = [
    { x0: 32, z0: 24, tiltX: 0.24, maxH: 10, halfW: 6.5, thick: 2.2 },
    { x0: 36, z0: 27, tiltX: 0.42, maxH: 9, halfW: 6.0, thick: 2.0 },
  ];

  for (let si = 0; si < slices.length; si += 1) {
    const s = slices[si];
    for (let h = 0; h <= s.maxH; h += 1) {
      const span = Math.sqrt(Math.max(0, 1 - (h / (s.maxH + 0.8)) ** 2)) * s.halfW;
      for (let v = -Math.ceil(span); v <= Math.ceil(span); v += 1) {
        for (let t = 0; t <= s.thick; t += 1) {
          const x = Math.round(s.x0 + t + h * s.tiltX - v * 0.35);
          const z = Math.round(s.z0 + v * 0.92 + t * 0.38);
          const y = 4 + h;
          const isCrust = h === 0 || Math.abs(v) >= span - 1.1 || h >= s.maxH - 1;
          const rnd = hash01(x, y, z, 89 + si * 11);
          let col;
          if (isCrust) {
            col = rnd > 0.6 ? 0x9c5522 : 0x7a3d16;
          } else {
            const isPore = !isLod1 && rnd > 0.78;
            col = isPore ? 0xc2a67a : rnd > 0.45 ? 0xf2e6cc : 0xe4d1aa;
          }
          g.set(x, y, z, col, 1);
        }
      }
    }
  }
}

function buildButterDishAndKnife(g, isLod1) {
  const cx = 37;
  const cz = 11;
  const creamGlaze = paint('glaze', 0xebe3d3);
  const slateRim = 0x526e85;

  // Small glazed ceramic butter ramekin
  lathe(
    g,
    cx,
    cz,
    [
      [4, 3.6],
      [5, 4.6],
      [7, 5.1],
      [8, 5.0],
    ],
    creamGlaze,
    'glaze'
  );

  // Hollow interior and fill with whipped salted butter swirl
  for (let y = 6; y <= 10; y += 1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 5; x <= cx + 5; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 3.7) {
          g.clear(x, y, z);
          if (y === 6 || (y === 7 && r <= 3.4) || (y === 8 && r <= 2.5) || (y === 9 && r <= 1.3)) {
            const h = hash01(x, y, z, 107);
            let col = h > 0.55 ? 0xfbe999 : h > 0.25 ? 0xf2d872 : 0xfff3b8;
            if (!isLod1 && y >= 8 && h > 0.84) col = 0xfaf8f2;
            g.set(x, y, z, col, 'glaze');
          }
        } else if (y === 8 && r <= 5.1) {
          g.set(x, y, z, slateRim, 'glaze');
        }
      }
    }
  }

  // Carved wooden butter knife resting beside the dish
  const boxwood = paint('timber', 0xc9965c);
  strand(
    g,
    [
      [43, 4.3, 9],
      [43.5, 4.3, 13],
      [44, 4.3, 17],
      [44.5, 4.3, 21],
    ],
    boxwood,
    0.7,
    'timber'
  );
  // Wider spreader blade tip with tiny dab of whipped butter
  g.box(42, 4, 8, 44, 4, 12, 0xd4a46a, 'timber');
  g.set(42, 5, 9, 0xfae896, 'glaze');
  g.set(43, 5, 10, 0xf2d872, 'glaze');
}

function buildWheatStalks(g, isLod1) {
  // Two golden dried wheat stalks curving gracefully along the front edge of the board
  const stalks = [
    {
      stem: [[10, 4.2, 34], [15, 4.3, 37], [21, 4.4, 39], [26, 4.6, 39.5]],
      headStart: [26, 4.6, 39.5],
      dx: 1,
      dz: -0.25,
    },
    {
      stem: [[12, 4.2, 36], [18, 4.4, 39], [24, 4.6, 41], [29, 4.8, 41]],
      headStart: [29, 4.8, 41],
      dx: 0.95,
      dz: -0.35,
    },
  ];

  for (let si = 0; si < stalks.length; si += 1) {
    const st = stalks[si];
    strand(g, st.stem, 0xc7963a, 0, 'thatch');

    // Braided golden wheat ear kernels
    for (let k = 0; k < 6; k += 1) {
      const kx = Math.round(st.headStart[0] + k * 1.45 * st.dx);
      const kz = Math.round(st.headStart[2] + k * 1.45 * st.dz);
      const ky = Math.round(st.headStart[1] + (k % 2) * 0.4);
      const side = k % 2 === 0 ? 1 : -1;
      g.set(kx, ky, kz, 0xe8be5e, 'thatch');
      g.set(kx + 1, ky, kz + side, 0xd4a342, 'thatch');
      g.set(kx, ky + 1, kz, 0xf2d27e, 'thatch');

      // Fine golden wheat awns (LOD0 only)
      if (!isLod1 && k >= 2) {
        g.set(kx + 2, ky + 1, kz + side, 0xdec06c, 'thatch');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(54, 24, 48, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  const cx = 26;
  const cz = 23;

  buildBreadboardAndNapkin(g, cx, cz);
  buildSourdoughBoule(g, isLod1);
  buildCutSlices(g, isLod1);
  buildButterDishAndKnife(g, isLod1);
  buildWheatStalks(g, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
