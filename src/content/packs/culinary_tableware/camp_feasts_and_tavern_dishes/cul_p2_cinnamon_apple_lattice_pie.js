/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_cinnamon_apple_lattice_pie.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Warm tavern cinnamon apple lattice pie: glazed terracotta-and-cream ceramic fluted pie
 * dish grounded flat at gy = 0, golden-brown crimped pastry crust rim, over-under woven
 * criss-cross lattice pastry top brushed with amber egg-wash and dusted with cinnamon sugar,
 * bubbling caramelized amber-red apple filling visible through every lattice diamond,
 * two curled cinnamon sticks, a star anise pod, and a brass pie server resting on the rim.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_cinnamon_apple_lattice_pie';

export const spec = Object.freeze({
  id: entryId,
  name: '肉桂苹果格纹派',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 6, style: 'pastry_plate' }),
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
        sizeM: Object.freeze([0.30, 0.10, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.10, 0.30]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 50;
const GRID_H = 18;
const GRID_D = 50;
const CX = 25;
const CZ = 25;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the glazed terracotta-and-cream ceramic fluted pie dish grounded flat
 * at gy = 0 (bufMinY = 0) with fluted exterior ribs and a cream glazed interior rim.
 */
function buildCeramicPieDish(g, pal) {
  const fluteCount = 24;

  // Flat grounded terracotta base & foot ring at gy = 0..1
  lathe(
    g,
    CX,
    CZ,
    [
      [0, 15.2],
      [1, 16.4],
    ],
    pal.terracottaDark,
    'glazed_ceramic'
  );

  // Inner cream ceramic floor at gy = 2
  lathe(
    g,
    CX,
    CZ,
    [
      [2, 16.8],
    ],
    pal.creamGlaze,
    'glazed_ceramic'
  );

  // Flared fluted terracotta exterior and cream interior walls (gy = 2..8)
  for (let y = 2; y <= 8; y += 1) {
    const t = (y - 2) / 6;
    const baseOut = 17.0 + t * 3.8;
    const baseIn = 15.4 + t * 3.2;
    const amp = 0.55 + t * 0.35;

    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -23; dx <= 23; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < baseIn - 1.0 || r > baseOut + amp + 1.2) continue;
        const theta = Math.atan2(dz, dx);
        const flute = Math.cos(fluteCount * theta);
        const rOut = baseOut + amp * flute;
        const rIn = baseIn + amp * 0.35 * flute;

        if (r <= rOut && r >= rIn) {
          const x = CX + dx;
          const z = CZ + dz;
          const isInnerWall = r < rIn + 0.95;
          let col;
          if (isInnerWall) {
            col = pal.creamGlaze(x, y, z);
          } else if (flute > 0.35 && r > rOut - 0.85) {
            col = pal.terracottaBright(x, y, z);
          } else if (flute < -0.4) {
            col = pal.terracottaDark(x, y, z);
          } else {
            col = pal.terracottaMid(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }

  // Wide ruffled cream-and-terracotta flared ceramic rim at gy = 8..9
  for (let dz = -24; dz <= 24; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 18.4 || r > 23.4) continue;
      const theta = Math.atan2(dz, dx);
      const flute = Math.cos(fluteCount * theta);
      const rOut = 21.8 + 0.85 * flute;
      if (r <= rOut) {
        const x = CX + dx;
        const z = CZ + dz;
        const isEdgeBand = r > rOut - 1.05;
        const col8 = isEdgeBand ? pal.terracottaMid(x, 8, z) : pal.creamRim(x, 8, z);
        g.set(x, 8, z, col8, 'glazed_ceramic');
        if (r >= 19.8) {
          const col9 = isEdgeBand ? pal.terracottaBright(x, 9, z) : pal.creamRim(x, 9, z);
          g.set(x, 9, z, col9, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Computes the gently domed pie filling surface height at grid (x, z).
 */
function fillingSurfaceY(dx, dz) {
  const rNorm = Math.min(1, Math.hypot(dx, dz) / 17.5);
  return 9.2 + 1.85 * (1 - rNorm * rNorm);
}

/**
 * Fills the ceramic pie dish with bubbling caramelized amber-red apple filling
 * and tender honey-gold apple chunks visible through every lattice opening.
 */
function buildAppleFilling(g, pal, isLod1) {
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 17.6) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const topY = Math.round(fillingSurfaceY(dx, dz));

      // Solid spiced apple base from gy = 3 up to topY
      for (let y = 3; y <= topY; y += 1) {
        const isSurface = y >= topY - 1;
        const h = hash2D(x, z, 17 + y);
        const sliceBand = Math.sin(dx * 0.72 + dz * 0.54 + h * 1.4);

        let col;
        let mat = 'glazed_ceramic';
        if (isSurface) {
          if (sliceBand > 0.42) {
            col = pal.appleChunkGold(x, y, z);
          } else if (sliceBand < -0.45) {
            col = pal.appleRuby(x, y, z);
          } else if (h > 0.78) {
            col = pal.syrupAmber(x, y, z);
          } else {
            col = pal.appleCaramel(x, y, z);
          }
        } else {
          col = pal.appleCaramel(x, y, z);
          mat = 1;
        }
        g.set(x, y, z, col, mat);
      }

      // Glossy bubbling caramelized syrup blisters peeking up on top (LOD0 detail)
      if (!isLod1 && r < 15.2) {
        const bubbleH = hash2D(x, z, 83);
        if (bubbleH > 0.91 && topY + 1 < GRID_H) {
          const bCol = bubbleH > 0.96 ? pal.syrupBubble(x, topY + 1, z) : pal.appleRuby(x, topY + 1, z);
          g.set(x, topY + 1, z, bCol, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Sculpts the golden-brown crimped pastry crust rim ringing the pie dish,
 * plus the over-under woven criss-cross lattice top brushed with amber egg-wash.
 */
function buildPastryCrustAndLattice(g, pal, isLod1) {
  const crimpCount = 24;

  // 1. Crimped golden-brown outer pastry rim (gy = 8..11)
  for (let dz = -21; dz <= 21; dz += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 16.0 || r > 20.6) continue;
      const theta = Math.atan2(dz, dx);
      const wave = Math.sin(crimpCount * theta);
      const rOut = 19.6 + 0.75 * wave;
      const rIn = 16.6 + 0.45 * wave;
      if (r > rOut || r < rIn) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const crownH = wave > 0.15 ? 11 : 10;

      for (let y = 9; y <= crownH; y += 1) {
        const isCrest = y === crownH && (wave > 0.35 || r > rOut - 0.9);
        const isInnerCrumb = r < rIn + 0.85;
        let col = pal.crustGolden(x, y, z);
        let mat = 1;
        if (isCrest) {
          col = pal.crustToasted(x, y, z);
          // Subtle egg-wash sheen on toasted crimp crests
          if (y === 11 && hash2D(x, z, 29) > 0.55) {
            col = pal.eggWash(x, y, z);
            mat = 'glazed_ceramic';
          }
        } else if (isInnerCrumb) {
          col = pal.crustButter(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Woven criss-cross lattice pastry strips across the domed apple filling
  const cosA = Math.cos(0.32);
  const sinA = Math.sin(0.32);
  const spacing = 6.2;
  const halfW = 1.42;

  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 17.7) continue;

      const u = dx * cosA - dz * sinA;
      const v = dx * sinA + dz * cosA;

      const iu = Math.round(u / spacing);
      const iv = Math.round(v / spacing);
      const du = Math.abs(u - iu * spacing);
      const dv = Math.abs(v - iv * spacing);

      const onU = du <= halfW;
      const onV = dv <= halfW;
      if (!onU && !onV) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const baseDome = fillingSurfaceY(dx, dz);

      // True over-under weave parity at strip intersections
      const uOver = (((iu + iv) % 2) + 2) % 2 === 0;
      let stripOffset;
      let edgeDist;
      if (onU && onV) {
        stripOffset = 1.65;
        edgeDist = uOver ? du : dv;
      } else if (onU) {
        const phase = Math.cos((v / spacing) * Math.PI);
        const dirSign = (((iu % 2) + 2) % 2 === 0) ? 1 : -1;
        stripOffset = 1.15 + 0.45 * dirSign * phase;
        edgeDist = du;
      } else {
        const phase = Math.cos((u / spacing) * Math.PI);
        const dirSign = (((iv % 2) + 2) % 2 === 0) ? -1 : 1;
        stripOffset = 1.15 + 0.45 * dirSign * phase;
        edgeDist = dv;
      }

      const yTop = Math.min(GRID_H - 2, Math.round(baseDome + stripOffset));
      const yBot = Math.max(9, yTop - 1);

      for (let y = yBot; y <= yTop; y += 1) {
        const isEdge = edgeDist > halfW - 0.52;
        const isCrown = y === yTop && !isEdge;
        let col = pal.crustGolden(x, y, z);
        let mat = 1;

        if (isEdge) {
          col = pal.crustToasted(x, y, z);
        } else if (isCrown) {
          // Amber egg-wash glaze on the raised lattice ridge
          if (hash2D(x, z, 61) > 0.42) {
            col = pal.eggWash(x, y, z);
            mat = 'glazed_ceramic';
          } else {
            col = pal.crustButter(x, y, z);
          }
        }
        g.set(x, y, z, col, mat);
      }

      // Coarse sparkling demerara sugar crystals & cinnamon flecks (LOD0 only)
      if (!isLod1 && yTop + 1 < GRID_H - 1) {
        const sh = hash2D(x, z, 97);
        if (sh > 0.89) {
          g.set(x, yTop + 1, z, pal.sugarCrystal(x, yTop + 1, z));
        } else if (sh < 0.09) {
          g.set(x, yTop, z, pal.cinnamonDust(x, yTop, z));
        }
      }
    }
  }

  // Extra fine cinnamon sugar crystals on the crimped rim (LOD0 only)
  if (!isLod1) {
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r < 17.0 || r > 19.6) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const h = hash2D(x, z, 131);
        if (h > 0.92 && g.isSolid(x, 11, z)) {
          g.set(x, 12, z, pal.sugarCrystal(x, 12, z));
        } else if (h < 0.07 && g.isSolid(x, 10, z)) {
          g.set(x, 11, z, pal.cinnamonDust(x, 11, z));
        }
      }
    }
  }
}

/**
 * Places two curled cinnamon sticks and a star anise pod resting beside the
 * brass pie server handle on the ceramic pie dish rim.
 */
function buildSpiceGarnishAndBrassServer(g, pal, isLod1) {
  // 1. Two curled cinnamon sticks resting at front-right rim (gy = 10..12)
  strand(
    g,
    [
      [CX + 11, 11, CZ + 14],
      [CX + 15, 11, CZ + 12],
      [CX + 19, 10, CZ + 10],
    ],
    pal.cinnamonBark,
    0.85
  );
  // Subtle rolled inner groove highlight on first stick
  strand(
    g,
    [
      [CX + 11, 12, CZ + 14],
      [CX + 15, 12, CZ + 12],
      [CX + 18, 11, CZ + 10],
    ],
    pal.cinnamonLight,
    0
  );

  // Second cinnamon stick slightly crossed over the first
  strand(
    g,
    [
      [CX + 13, 12, CZ + 16],
      [CX + 16, 12, CZ + 13],
      [CX + 19, 11, CZ + 9],
    ],
    pal.cinnamonDark,
    0.8
  );
  if (!isLod1) {
    g.set(CX + 13, 12, CZ + 16, pal.cinnamonLight(CX + 13, 12, CZ + 16));
    g.set(CX + 19, 11, CZ + 9, pal.cinnamonLight(CX + 19, 11, CZ + 9));
  }

  // 2. Star anise pod resting on the rim beside the cinnamon sticks
  const ax = CX + 19;
  const ay = 10;
  const az = CZ + 4;
  g.ellipsoid(ax, ay, az, 1.3, 0.9, 1.3, pal.anisePod);
  const arms = 6;
  for (let i = 0; i < arms; i += 1) {
    const ang = (i / arms) * Math.PI * 2 + 0.2;
    const tipX = Math.round(ax + Math.cos(ang) * 2.6);
    const tipZ = Math.round(az + Math.sin(ang) * 2.6);
    strand(
      g,
      [
        [ax, ay, az],
        [tipX, ay, tipZ],
      ],
      pal.anisePod,
      0
    );
    if (!isLod1) {
      const midX = Math.round(ax + Math.cos(ang) * 1.4);
      const midZ = Math.round(az + Math.sin(ang) * 1.4);
      g.set(midX, ay + 1, midZ, pal.aniseSeed(midX, ay + 1, midZ));
    }
  }
  g.set(ax, ay + 1, az, pal.aniseSeed(ax, ay + 1, az));

  // 3. Brass pie server handle resting along the back-right / right rim edge
  // Triangular brass blade heel resting on the inner rim (gy = 10..11)
  for (let i = 0; i <= 4; i += 1) {
    const bx = CX + 13 + i;
    const bz = CZ - 11 - Math.round(i * 0.45);
    const halfSpan = Math.max(0, 2 - Math.floor(i * 0.45));
    for (let w = -halfSpan; w <= halfSpan; w += 1) {
      g.set(bx, 11, bz + w, pal.brassBright(bx, 11, bz + w), 'glazed_ceramic');
    }
  }
  // Ornate stepped bolster collar
  g.ellipsoid(CX + 18, 11, CZ - 13, 1.1, 0.9, 1.1, pal.brassMid, 'glazed_ceramic');

  // Gently arched vintage brass server handle extending along the outer rim
  strand(
    g,
    [
      [CX + 18, 11, CZ - 13],
      [CX + 20, 11, CZ - 15],
      [CX + 22, 10, CZ - 17],
      [CX + 23, 10, CZ - 19],
    ],
    pal.brassMid,
    0.75,
    'glazed_ceramic'
  );
  // Rounded brass finial knob at handle end
  g.ellipsoid(CX + 23, 10, CZ - 19, 1.2, 0.9, 1.2, pal.brassBright, 'glazed_ceramic');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    terracottaMid: paint('glaze', 0xb85533),
    terracottaDark: paint('glaze', 0x8f3c20),
    terracottaBright: paint('glaze', 0xd46e46),
    creamGlaze: paint('glaze', 0xf0e4cf),
    creamRim: paint('glaze', 0xfaf2e3),

    appleCaramel: paint('glaze', 0x9c4216),
    appleChunkGold: paint('glaze', 0xd98c2e),
    appleRuby: paint('glaze', 0xb82e1e),
    syrupAmber: paint('glaze', 0xc45e18),
    syrupBubble: paint('glaze', 0xe88628),

    crustGolden: paint('plaster', 0xd48e38),
    crustToasted: paint('plaster', 0xa65c1c),
    crustButter: paint('plaster', 0xebb960),
    eggWash: paint('glaze', 0xd98224),

    sugarCrystal: paint('plaster', 0xfaf3e4),
    cinnamonDust: paint('ashlar', 0x6b3214),

    cinnamonBark: paint('timber', 0x7d3d1e),
    cinnamonDark: paint('timber', 0x572610),
    cinnamonLight: paint('timber', 0xa65b32),

    anisePod: paint('ashlar', 0x542210),
    aniseSeed: paint('plaster', 0xb56d2c),

    brassMid: paint('metal', 0xc99638),
    brassBright: paint('metal', 0xebd078),
  };

  // 1. Glazed terracotta-and-cream fluted ceramic pie dish grounded at gy = 0
  buildCeramicPieDish(g, pal);

  // 2. Bubbling caramelized amber-red apple filling
  buildAppleFilling(g, pal, isLod1);

  // 3. Crimped golden-brown pastry rim + woven lattice top with egg-wash & sugar
  buildPastryCrustAndLattice(g, pal, isLod1);

  // 4. Two curled cinnamon sticks, star anise pod, and brass pie server handle on rim
  buildSpiceGarnishAndBrassServer(g, pal, isLod1);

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
