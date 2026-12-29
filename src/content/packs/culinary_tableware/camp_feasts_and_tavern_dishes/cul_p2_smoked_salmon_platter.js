/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_smoked_salmon_platter.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Chilled smoked salmon platter: rectangular dark-slate slab inset into a pale Nordic
 * birch serving frame grounded at gy = 0, fanned overlapping ribbons of glossy
 * coral-orange smoked salmon with pale fat marbling stripes, fluted ceramic ramekin
 * of whipped dill-horseradish cream, pickled red onion rings, emerald capers, dark
 * rye-bread triangles, fresh dill sprigs, and bright lemon wedges (no baked cold mist).
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_smoked_salmon_platter';

export const spec = Object.freeze({
  id: entryId,
  name: '烟熏鲑鱼冷盘',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.048 }),
  serving: Object.freeze({ portions: 4, style: 'chilled_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plate', 'roast_platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.08, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.08, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 66;
const GRID_H = 16;
const GRID_D = 48;
const CX = 33;
const CZ = 24;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function sdRoundedRect(dx, dz, hx, hz, r) {
  const qx = Math.abs(dx) - (hx - r);
  const qz = Math.abs(dz) - (hz - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

/**
 * Builds the flat grounded pale Nordic birch frame (gy = 0..4) with inset dark
 * cleft slate serving slab (gy = 2..3).
 */
function buildSlateAndBirchBoard(g, pal) {
  const hx = 31.2;
  const hz = 22.2;
  const cornerR = 2.6;

  for (let y = 0; y <= 4; y += 1) {
    const inset = y === 0 ? 0.6 : 0;
    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -32; dx <= 32; dx += 1) {
        const d = sdRoundedRect(dx, dz, hx - inset, hz - inset, cornerR);
        if (d > 0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const inSlate = Math.abs(dx) <= 27 && Math.abs(dz) <= 18;

        // Recessed dark slate tray sits at gy = 2..3; birch rim rises to gy = 4
        if (inSlate && y === 4) continue;

        if (inSlate && y >= 2) {
          // Matte dark blue-charcoal cleft slate with subtle diagonal strata
          const strata = Math.sin((dx * 0.28 + dz * 0.45) * 0.9);
          const slateFn =
            strata > 0.45 ? pal.slateLight : strata < -0.45 ? pal.slateDeep : pal.slateMid;
          g.set(x, y, z, slateFn(x, y, z), 1);
          continue;
        }

        // Pale Nordic birch outer frame with subtle miter seam near corners
        const isMiter = Math.abs(Math.abs(dx) - (Math.abs(dz) + 9)) <= 0.6 && !inSlate && y === 4;
        const isSideGrip = y <= 1 && Math.abs(dx) >= 29 && Math.abs(dz) <= 6;
        if (isSideGrip) continue;

        let birchFn = pal.birchMid;
        if (y === 0) {
          birchFn = pal.birchShadow;
        } else if (isMiter) {
          birchFn = pal.birchGrain;
        } else if (y === 4 && d > -1.2) {
          birchFn = pal.birchLight;
        }
        g.set(x, y, z, birchFn(x, y, z), 'timber');
      }
    }
  }
}

/**
 * Sculpts a single silky overlapping ribbon of smoked salmon with diagonal
 * pale fat marbling stripes.
 */
function stampSalmonRibbon(g, pal, cx, cz, len, width, yaw, lift) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const span = Math.ceil(len + width) + 2;

  for (let dz = -span; dz <= span; dz += 1) {
    for (let dx = -span; dx <= span; dx += 1) {
      const lx = dx * cosA + dz * sinA;
      const lz = -dx * sinA + dz * cosA;
      const u = lx / len;
      const v = lz / width;
      if (Math.abs(u) > 1.0) continue;

      // Gently curved ribbon silhouette tapering slightly at the ends
      const ribbonEdge = 1.0 - 0.25 * u * u;
      if (Math.abs(v) > ribbonEdge) continue;

      // Soft draped fold ripple along the ribbon length
      const waveH = 1.45 + 0.85 * Math.sin(u * 2.8 + 0.5) + lift;
      const thickness = 1.65 * (1 - 0.28 * v * v);
      const yTop = Math.round(4 + waveH);
      const yBot = Math.max(4, Math.round(yTop - thickness));

      const x = Math.round(cx + dx);
      const z = Math.round(cz + dz);
      if (x < CX - 26 || x > CX + 26 || z < CZ - 17 || z > CZ + 17) continue;

      // Characteristic pale cream-peach fat marbling stripes running across the fillet
      const stripePhase = Math.sin((lx * 0.95 + lz * 0.55) * 1.45);
      const isMarbling = stripePhase > 0.72;
      const isEdgeDeep = Math.abs(v) > ribbonEdge * 0.78;

      for (let y = yBot; y <= yTop; y += 1) {
        let colorFn = pal.salmonCoral;
        if (isMarbling && y === yTop) {
          colorFn = pal.salmonMarbling;
        } else if (isEdgeDeep) {
          colorFn = pal.salmonDeep;
        } else if (y === yTop && stripePhase > 0.25) {
          colorFn = pal.salmonBright;
        }
        g.set(x, y, z, colorFn(x, y, z), 'glaze');
      }
    }
  }
}

/**
 * Arranges two sweeping fanned rows of overlapping smoked salmon ribbons across
 * the left and center of the dark slate board.
 */
function buildSalmonFan(g, pal) {
  // Back sweeping fan row (5 ribbons)
  const backRow = [
    { dx: -18, dz: -7, len: 6.4, w: 3.1, yaw: 0.42, lift: 0.2 },
    { dx: -13, dz: -8, len: 6.8, w: 3.2, yaw: 0.24, lift: 0.5 },
    { dx: -7, dz: -8, len: 7.0, w: 3.2, yaw: 0.08, lift: 0.8 },
    { dx: -1, dz: -7, len: 6.8, w: 3.1, yaw: -0.1, lift: 1.0 },
    { dx: 4, dz: -5, len: 6.2, w: 3.0, yaw: -0.28, lift: 0.7 },
  ];
  for (const r of backRow) {
    stampSalmonRibbon(g, pal, CX + r.dx, CZ + r.dz, r.len, r.w, r.yaw, r.lift);
  }

  // Front overlapping fan row (4 richer folded ribbons)
  const frontRow = [
    { dx: -16, dz: 1, len: 6.5, w: 3.2, yaw: 0.34, lift: 0.6 },
    { dx: -10, dz: 2, len: 7.0, w: 3.3, yaw: 0.16, lift: 1.0 },
    { dx: -3, dz: 2, len: 7.0, w: 3.3, yaw: -0.05, lift: 1.2 },
    { dx: 3, dz: 3, len: 6.3, w: 3.1, yaw: -0.25, lift: 0.8 },
  ];
  for (const r of frontRow) {
    stampSalmonRibbon(g, pal, CX + r.dx, CZ + r.dz, r.len, r.w, r.yaw, r.lift);
  }
}

/**
 * Builds the fluted white ceramic ramekin of whipped dill-horseradish cream
 * on the upper-right quadrant of the slate board.
 */
function buildHorseradishRamekin(g, pal, isLod1) {
  const rx = CX + 17;
  const rz = CZ - 8;

  // Fluted porcelain ramekin walls (gy = 4..10)
  for (let y = 4; y <= 10; y += 1) {
    const rBase = y === 4 ? 5.2 : y === 10 ? 6.1 : 5.8;
    const rIn = y === 4 ? 0 : 4.5;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const flute = y >= 5 && y <= 9 ? Math.cos(theta * 16) * 0.25 : 0;
        const rOut = rBase + flute;
        if (r > rOut || r < rIn) continue;

        const isRim = y === 10;
        const cFn = isRim ? pal.ramekinRim : flute > 0.1 ? pal.ramekinWhite : pal.ramekinShade;
        g.set(rx + dx, y, rz + dz, cFn(rx + dx, y, rz + dz), 'glaze');
      }
    }
  }

  // Whipped ivory dill-horseradish cream mound with spiral swirl peak (gy = 9..12)
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 4.6) continue;
      const theta = Math.atan2(dz, dx);
      const swirl = Math.sin(r * 1.6 - theta * 2) * 0.45;
      const dome = 1.9 * (1 - (r * r) / 23.0) + swirl;
      const topY = Math.round(9.4 + Math.max(0, dome));

      for (let y = 9; y <= Math.min(12, topY); y += 1) {
        const h = hash2D(rx + dx, rz + dz, 47 + y);
        const isDillFleck = !isLod1 && y === topY && h > 0.82;
        const cFn = isDillFleck
          ? pal.dillBright
          : y >= 11
            ? pal.creamPeak
            : pal.creamBase;
        g.set(rx + dx, y, rz + dz, cFn(rx + dx, y, rz + dz), 'plaster');
      }
    }
  }
}

/**
 * Stamps a crisp Nordic dark rye-bread triangle resting at a slight overlap angle.
 */
function stampRyeTriangle(g, pal, cx, cz, size, yaw, baseY) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const span = Math.ceil(size) + 2;

  for (let dz = -span; dz <= span; dz += 1) {
    for (let dx = -span; dx <= span; dx += 1) {
      const lx = dx * cosA + dz * sinA;
      const lz = -dx * sinA + dz * cosA;
      // Right-angled triangle cut (diagonal sandwich quarter)
      if (lx < -size * 0.5 || lz < -size * 0.5 || lx + lz > size * 0.55) continue;

      const x = Math.round(cx + dx);
      const z = Math.round(cz + dz);
      if (x < CX - 26 || x > CX + 26 || z < CZ - 17 || z > CZ + 17) continue;

      const isCrust = lx <= -size * 0.5 + 1.1 || lz <= -size * 0.5 + 1.1;
      for (let dy = 0; dy <= 1; dy += 1) {
        const y = baseY + dy;
        const h = hash2D(x, z, 91 + dy);
        let cFn = pal.ryeCrumb;
        if (isCrust) {
          cFn = pal.ryeCrust;
        } else if (dy === 1 && h > 0.87) {
          cFn = pal.ryeSeed;
        } else if (dy === 0) {
          cFn = pal.ryeDark;
        }
        g.set(x, y, z, cFn(x, y, z), 'plaster');
      }
    }
  }
}

/**
 * Stamps a bright crescent lemon wedge with yellow rind, white pith, and glossy citrus segments.
 */
function stampLemonWedge(g, pal, cx, cz, rad, yaw) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const span = Math.ceil(rad) + 1;

  for (let dy = 0; dy <= 4; dy += 1) {
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const lx = dx * cosA + dz * sinA;
        const lz = -dx * sinA + dz * cosA;
        // Wedge crescent resting on its curved rind along the bottom
        const r = Math.hypot(lx, dy - rad * 0.85);
        if (r > rad || dy > rad * 0.9) continue;
        const halfThick = 1.7 * (1 - 0.55 * (dy / Math.max(1, rad)));
        if (Math.abs(lz) > halfThick) continue;

        const x = Math.round(cx + dx);
        const y = 4 + dy;
        const z = Math.round(cz + dz);

        let cFn = pal.lemonFlesh;
        let mat = 'glaze';
        if (r >= rad - 0.95) {
          cFn = pal.lemonRind;
        } else if (r >= rad - 1.65) {
          cFn = pal.lemonPith;
          mat = 'plaster';
        }
        g.set(x, y, z, cFn(x, y, z), mat);
      }
    }
  }
}

/**
 * Places pickled red onion rings, emerald capers, feathery dill sprigs, dark rye-bread
 * triangles, and bright lemon wedges across the platter.
 */
function buildAccompaniments(g, pal, isLod1) {
  // 1. Pickled red onion rings draped lightly over the smoked salmon ribbons
  const onionRings = [
    { dx: -14, dz: -4, r: 3.0 },
    { dx: -6, dz: -2, r: 3.2 },
    { dx: 1, dz: -1, r: 2.8 },
    { dx: -11, dz: 5, r: 2.9 },
    { dx: -1, dz: 6, r: 2.7 },
  ];
  for (const ring of onionRings) {
    for (let i = 0; i < 20; i += 1) {
      const ang = (i / 20) * Math.PI * 2;
      const ox = Math.round(CX + ring.dx + Math.cos(ang) * ring.r);
      const oz = Math.round(CZ + ring.dz + Math.sin(ang) * ring.r);
      let topY = 4;
      for (let y = 9; y >= 4; y -= 1) {
        if (g.isSolid(ox, y, oz)) {
          topY = y;
          break;
        }
      }
      const oy = Math.min(GRID_H - 2, topY + 1);
      const cFn = i % 3 === 0 ? pal.onionBright : i % 3 === 1 ? pal.onionMagenta : pal.onionPale;
      g.set(ox, oy, oz, cFn(ox, oy, oz), 'plaster');
    }
  }

  // 2. Dark rye-bread triangles fanned on the lower-right corner of the slate
  stampRyeTriangle(g, pal, CX + 13, CZ + 8, 7.2, 0.25, 4);
  stampRyeTriangle(g, pal, CX + 17, CZ + 10, 7.2, 0.05, 5);
  stampRyeTriangle(g, pal, CX + 21, CZ + 6, 7.0, -0.25, 4);
  stampRyeTriangle(g, pal, CX + 22, CZ + 12, 6.8, -0.45, 5);

  // 3. Bright lemon wedges tucked along the platter edges
  stampLemonWedge(g, pal, CX - 19, CZ + 12, 4.4, 0.35);
  stampLemonWedge(g, pal, CX - 12, CZ + 14, 4.2, -0.15);
  stampLemonWedge(g, pal, CX + 6, CZ - 13, 4.1, 0.75);

  // 4. Emerald capers & fresh feathery dill sprigs (capers & fine dill flecks omitted in LOD1)
  if (!isLod1) {
    const caperSpots = [
      [-17, -10],
      [-9, -11],
      [-2, -11],
      [-16, -2],
      [-8, 0],
      [-2, 1],
      [4, -2],
      [-13, 8],
      [-5, 9],
      [3, 9],
      [9, 2],
      [9, -5],
      [11, 13],
      [-21, 5],
      [0, -5],
      [-11, -6],
    ];
    for (let i = 0; i < caperSpots.length; i += 1) {
      const [cdx, cdz] = caperSpots[i];
      const cx = CX + cdx;
      const cz = CZ + cdz;
      let topY = 4;
      for (let y = 9; y >= 4; y -= 1) {
        if (g.isSolid(cx, y, cz)) {
          topY = y;
          break;
        }
      }
      const cy = Math.min(GRID_H - 2, topY + 1);
      g.set(cx, cy, cz, (i % 2 === 0 ? pal.caperDark : pal.caperMid)(cx, cy, cz), 'foliage');
    }
  }

  // Fresh feathery dill sprigs tucked beside the salmon and ramekin
  const dillSprigs = [
    [
      [CX - 22, 5, CZ - 1],
      [CX - 20, 6, CZ + 3],
      [CX - 18, 6, CZ + 6],
    ],
    [
      [CX + 9, 5, CZ - 2],
      [CX + 10, 6, CZ + 2],
      [CX + 11, 6, CZ + 5],
    ],
    [
      [CX - 4, 7, CZ - 12],
      [CX, 7, CZ - 13],
      [CX + 3, 7, CZ - 12],
    ],
  ];
  for (const pts of dillSprigs) {
    strand(g, pts, pal.dillDeep, 0, 'foliage');
    if (!isLod1) {
      for (const [px, py, pz] of pts) {
        g.set(px + 1, py + 1, pz, pal.dillBright(px + 1, py + 1, pz), 'foliage');
        g.set(px, py + 1, pz - 1, pal.dillMid(px, py + 1, pz - 1), 'foliage');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const pal = {
    // Pale Nordic birch frame & dark cleft slate platter
    birchLight: paint('timber', 0xebd7b2),
    birchMid: paint('timber', 0xd9be91),
    birchGrain: paint('timber', 0xbd9d6e),
    birchShadow: paint('timber', 0xa18054),
    slateDeep: paint('ashlar', 0x262b33),
    slateMid: paint('ashlar', 0x343a44),
    slateLight: paint('ashlar', 0x454d59),

    // Glossy coral-orange smoked salmon & pale fat marbling
    salmonDeep: paint('glaze', 0xd65133),
    salmonCoral: paint('glaze', 0xed7247),
    salmonBright: paint('glaze', 0xfa8c5c),
    salmonMarbling: paint('glaze', 0xfce0ce),

    // Fluted ceramic ramekin & whipped dill-horseradish cream
    ramekinWhite: paint('glaze', 0xf5f2eb),
    ramekinRim: paint('glaze', 0xfffdf8),
    ramekinShade: paint('glaze', 0xded9cc),
    creamBase: paint('silk', 0xf5f0e1),
    creamPeak: paint('silk', 0xfffdf7),

    // Pickled red onion rings
    onionMagenta: paint('silk', 0xb8285c),
    onionBright: paint('silk', 0xdc5282),
    onionPale: paint('silk', 0xf5bfd2),

    // Emerald capers & fresh feathery dill
    caperDark: paint('plaster', 0x35592b),
    caperMid: paint('plaster', 0x4f7a3c),
    dillDeep: paint('silk', 0x246e31),
    dillMid: paint('silk', 0x3b9645),
    dillBright: paint('silk', 0x67c462),

    // Dark Nordic rye-bread triangles
    ryeCrust: paint('plaster', 0x3d2618),
    ryeDark: paint('plaster', 0x523623),
    ryeCrumb: paint('plaster', 0x6b4b34),
    ryeSeed: paint('plaster', 0xdcc599),

    // Bright lemon wedges
    lemonRind: paint('glaze', 0xf0c829),
    lemonPith: paint('plaster', 0xfcf6e3),
    lemonFlesh: paint('glaze', 0xf7e068),
  };

  // 1. Flat grounded Nordic birch-framed dark slate serving board at gy = 0
  buildSlateAndBirchBoard(g, pal);

  // 2. Fanned overlapping ribbons of glossy coral-orange smoked salmon with fat marbling
  buildSalmonFan(g, pal);

  // 3. Fluted white ceramic ramekin of whipped dill-horseradish cream
  buildHorseradishRamekin(g, pal, isLod1);

  // 4. Pickled red onion rings, rye-bread triangles, lemon wedges, capers & dill
  buildAccompaniments(g, pal, isLod1);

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
