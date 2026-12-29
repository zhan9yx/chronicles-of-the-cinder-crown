/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/cul_p2_thatched_beehive_rack.js
 * Pack: pack_c10_farmlands_pastures_and_fences
 * Rustic rural thatched beehive rack: four sturdy pegged cedar posts grounded on cedar
 * base skids at gy = 0 with diagonal knee braces, a slatted lower harvest shelf for honey
 * jars, an upper plank hive bench holding two coiled golden-straw woven skep beehives
 * with recessed dark entry arches, wooden flight boards, and beeswax drip stains, sheltered
 * beneath a sloped golden-ochre bundled thatch eaves roof with a lashed ridge pole and
 * wildflowers tucked around the post feet.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c10_frm_thatched_beehive_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '茅草蜂箱架',
  category: 'furnishing',
  subCategory: 'farm_apiary_rack',
  voxelSizeMeters: 0.014,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'apiary_beehive_rack',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_beehive_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  { id: 'honey_harvest', kind: 'resource', socket: 'sock_beehive_rack_front', at: [0, 0.62, 0.14] },
  displayPort('hive_jar_shelf', 'sock_beehive_rack_front', [0, 0.22, 0.04], [0.76, 0.26, 0.34], ['specimen_jar', 'bottle', 'small_prop'], 'surface')
);

const VS = 0.014;
const GRID_W = 82;
const GRID_H = 86;
const GRID_D = 48;
const CX = 41;
const CZ = 24;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the grounded cedar base skids (gy = 0), four pegged cedar posts,
 * diagonal knee braces, slatted lower harvest shelf (gy = 15), upper plank
 * hive bench (gy = 38), and rustic back windbreak rail.
 */
function buildCedarFrameAndShelves(g, pal) {
  const postXs = [CX - 28, CX + 28];
  const postZs = [CZ - 12, CZ + 11];

  // 1. Two grounded cedar ground skids running front-to-back at gy = 0..3 (bufMinY = 0)
  for (const px of postXs) {
    g.box(px - 2, 0, CZ - 16, px + 2, 2, CZ + 15, pal.cedarDark, 'timber');
    g.box(px - 2, 3, CZ - 15, px + 2, 3, CZ + 14, pal.cedarMid, 'timber');
    g.clearBox(px - 2, 2, CZ - 16, px + 2, 3, CZ - 16);
    g.clearBox(px - 2, 2, CZ + 15, px + 2, 3, CZ + 15);
  }

  // 2. Four sturdy vertical cedar posts (4x4) rising from gy = 0 to gy = 63
  for (const px of postXs) {
    for (const pz of postZs) {
      g.box(px - 1, 0, pz - 1, px + 2, 7, pz + 2, pal.cedarDark, 'timber');
      g.box(px - 1, 8, pz - 1, px + 2, 63, pz + 2, pal.cedarMid, 'timber');
    }
  }

  // 3. Lower slatted harvest shelf at gy = 13..15 (clear open display space above)
  g.box(CX - 28, 13, CZ - 12, CX + 28, 14, CZ - 10, pal.cedarDark, 'timber');
  g.box(CX - 28, 13, CZ + 10, CX + 28, 14, CZ + 12, pal.cedarDark, 'timber');
  for (const px of postXs) {
    g.box(px - 1, 13, CZ - 12, px + 2, 14, CZ + 12, pal.cedarDark, 'timber');
  }
  const slatZs = [CZ - 10, CZ - 5, CZ, CZ + 5, CZ + 10];
  for (let i = 0; i < slatZs.length; i += 1) {
    const sz = slatZs[i];
    const colFn = i % 2 === 0 ? pal.cedarLight : pal.cedarMid;
    g.box(CX - 27, 15, sz - 1, CX + 27, 15, sz + 1, colFn, 'timber');
  }

  // 4. Upper plank hive bench at gy = 36..38 supporting the two skep beehives
  g.box(CX - 29, 35, CZ - 12, CX + 29, 37, CZ - 10, pal.cedarDark, 'timber');
  g.box(CX - 29, 35, CZ + 10, CX + 29, 37, CZ + 12, pal.cedarDark, 'timber');
  for (const px of postXs) {
    g.box(px - 2, 35, CZ - 12, px + 2, 37, CZ + 12, pal.cedarDark, 'timber');
  }
  g.box(CX - 31, 38, CZ - 13, CX + 31, 38, CZ + 13, (x, y, z) => {
    if (z === CZ - 4 || z === CZ + 4) return pal.cedarDark(x, y, z);
    return pal.cedarLight(x, y, z);
  }, 'timber');

  // 5. Rustic back windbreak rails behind the beehives (z = CZ - 12, gy = 43..56)
  g.box(CX - 27, 44, CZ - 12, CX + 27, 46, CZ - 11, pal.cedarMid, 'timber');
  g.box(CX - 27, 52, CZ - 12, CX + 27, 54, CZ - 11, pal.cedarMid, 'timber');

  // 6. Upper eaves tie beams and side plates (gy = 61..64)
  g.box(CX - 33, 62, CZ - 12, CX + 33, 64, CZ - 10, pal.cedarDark, 'timber');
  g.box(CX - 33, 62, CZ + 10, CX + 33, 64, CZ + 12, pal.cedarDark, 'timber');
  for (const px of postXs) {
    g.box(px - 1, 61, CZ - 14, px + 2, 63, CZ + 13, pal.cedarMid, 'timber');
  }

  // 7. Diagonal cedar knee braces at upper eaves and upper bench joints
  for (const side of [-1, 1]) {
    const px = CX + side * 28;
    const inDir = -side;
    for (const pz of postZs) {
      strand(
        g,
        [
          [px + inDir * 1, 52, pz],
          [px + inDir * 9, 62, pz],
        ],
        pal.cedarDark,
        0.9,
        'timber'
      );
      strand(
        g,
        [
          [px + inDir * 1, 27, pz],
          [px + inDir * 8, 35, pz],
        ],
        pal.cedarDark,
        0.85,
        'timber'
      );
    }
    strand(
      g,
      [
        [px, 53, CZ - 11],
        [px, 61, CZ - 4],
      ],
      pal.cedarDark,
      0.8,
      'timber'
    );
    strand(
      g,
      [
        [px, 53, CZ + 10],
        [px, 61, CZ + 3],
      ],
      pal.cedarDark,
      0.8,
      'timber'
    );
  }

  // 8. Oak mortise-and-tenon wooden pegs protruding on the front and rear posts
  const pegYs = [14, 36, 62];
  for (const px of postXs) {
    for (const py of pegYs) {
      g.box(px, py, CZ + 12, px + 1, py + 1, CZ + 13, pal.pegOak, 'endgrain');
      g.box(px, py, CZ - 13, px + 1, py + 1, CZ - 12, pal.pegOak, 'endgrain');
    }
  }
}

/**
 * Sculpts one coiled golden-straw woven skep beehive resting on the upper
 * cedar bench with a dark recessed entry arch, wooden flight board, and
 * glistening beeswax drip stains.
 */
function buildWovenSkepHive(g, pal, hx, hz) {
  // Wooden flight/landing board projecting forward from the hive base (gy = 38..39)
  g.box(hx - 6, 39, hz + 7, hx + 6, 39, hz + 14, pal.cedarLight, 'timber');
  g.box(hx - 6, 38, hz + 13, hx + 6, 38, hz + 16, pal.cedarMid, 'timber');

  // Coiled golden-straw skep dome (gy = 39..59)
  const profile = [
    [39, 9.6],
    [41, 10.3],
    [43, 10.6],
    [46, 10.5],
    [49, 10.0],
    [52, 9.0],
    [55, 7.2],
    [57, 4.8],
    [59, 2.2],
  ];

  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const baseR = r0 + (r1 - r0) * t;
      const isGroove = y % 2 === 0;
      const r = baseR + (isGroove ? -0.45 : 0.25);
      const colFn = (x, cy, z) => {
        const theta = Math.atan2(z - hz, x - hx);
        const stitch = Math.abs(Math.sin(theta * 8)) > 0.94;
        if (stitch && !isGroove) return pal.ropeHemp(x, cy, z);
        if (isGroove) return pal.strawShadow(x, cy, z);
        return y >= 55 ? pal.strawBright(x, cy, z) : pal.strawGold(x, cy, z);
      };
      g.ellipsoid(hx, y, hz, r, 0.52, r, colFn, 'thatch');
    }
  }

  // Braided top knot handle on the skep crown (gy = 59..61)
  lathe(
    g,
    hx,
    hz,
    [
      [59, 2.5],
      [60, 1.8],
      [61, 1.2],
    ],
    pal.ropeHemp,
    'fabric'
  );

  // Dark recessed arched bee entry opening on the front base (+Z face, gy = 40..44)
  for (let y = 40; y <= 44; y += 1) {
    const halfW = y <= 43 ? 2 : 1;
    g.clearBox(hx - halfW, y, hz + 8, hx + halfW, y, hz + 12);
    g.box(hx - halfW, y, hz + 6, hx + halfW, y, hz + 7, pal.hiveInterior, 'stone');
  }
  strand(
    g,
    [
      [hx - 3, 40, hz + 10],
      [hx - 3, 44, hz + 10],
      [hx, 45, hz + 10],
      [hx + 3, 44, hz + 10],
      [hx + 3, 40, hz + 10],
    ],
    pal.strawBright,
    0,
    'thatch'
  );

  // Glistening golden beeswax & honey drip stains around the arch & flight board
  g.box(hx - 2, 44, hz + 10, hx + 1, 45, hz + 10, pal.beeswaxGold, 'glaze');
  g.box(hx - 3, 40, hz + 11, hx - 2, 41, hz + 11, pal.beeswaxAmber, 'glaze');
  g.box(hx + 1, 40, hz + 11, hx + 3, 40, hz + 12, pal.beeswaxGold, 'glaze');
  g.box(hx - 1, 39, hz + 11, hx + 2, 39, hz + 14, pal.beeswaxAmber, 'glaze');
}

/**
 * Builds the sloped golden-ochre bundled thatch eaves roof (gy = 61..83)
 * with cedar gable rafters, layered thatch courses, and a lashed ridge pole.
 */
function buildThatchEavesRoof(g, pal, isLod1) {
  const halfW = 34;
  const halfD = 19;
  const eaveY = 62;
  const peakY = 80;

  // 1. Cedar gable rafters underneath the thatch roof
  for (const rx of [CX - 31, CX - 15, CX, CX + 15, CX + 31]) {
    strand(
      g,
      [
        [rx, eaveY, CZ - 18],
        [rx, peakY - 1, CZ],
        [rx, eaveY, CZ + 18],
      ],
      pal.cedarDark,
      0.85,
      'timber'
    );
  }

  // 2. Sloped golden-ochre bundled thatch eaves roof (clean greedy-meshed courses)
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const absZ = Math.abs(dz);
    const t = absZ / halfD;
    const surfY = Math.round(peakY - (peakY - eaveY) * Math.pow(t, 0.92));
    const thick = absZ > halfD - 3 ? 3 : 2;
    const topY = Math.min(GRID_H - 4, surfY);
    const botY = Math.max(eaveY - 2, surfY - thick);
    const courseBand = Math.floor(absZ / 5) % 2;

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = CX + dx;
      const z = CZ + dz;
      const bundle = Math.floor((dx + 40) / 6);
      const isBundleSeam = (dx + 40) % 6 === 0;

      for (let y = botY; y <= topY; y += 1) {
        let col;
        if (y === botY) {
          col = 0x6b4717;
        } else if (isBundleSeam) {
          col = 0x966720;
        } else if ((bundle + courseBand) % 2 === 0 && y === topY) {
          col = 0xd9aa4c;
        } else {
          col = y === topY ? pal.thatchOchre(x & ~3, y, z & ~1) : 0xa87a2a;
        }
        g.set(x, y, z, col, 'thatch');
      }

      // Clean eaves drip line (avoid 1-voxel noisy wisps)
    }
  }

  // 3. Lashed cedar ridge pole crowning the thatch peak (gy = 81..82)
  g.box(CX - halfW - 1, peakY + 1, CZ - 1, CX + halfW + 1, peakY + 2, CZ + 1, pal.cedarDark, 'timber');
  for (let lx = CX - 34; lx <= CX + 34; lx += 11) {
    g.box(lx, peakY, CZ - 2, lx + 1, peakY + 3, CZ + 2, pal.ropeHemp, 'fabric');
  }
  for (const side of [-1, 1]) {
    const gx = CX + side * (halfW - 1);
    strand(
      g,
      [
        [gx, peakY - 1, CZ - 4],
        [gx, peakY + 4, CZ + 2],
      ],
      pal.cedarMid,
      0.55,
      'timber'
    );
    strand(
      g,
      [
        [gx, peakY - 1, CZ + 4],
        [gx, peakY + 4, CZ - 2],
      ],
      pal.cedarMid,
      0.55,
      'timber'
    );
  }
}

/**
 * Plants rustic grass tufts and wildflowers tucked around the grounded cedar
 * post feet (gy = 0..7), simplifying tiny petals in LOD1.
 */
function buildFootWildflowers(g, pal, isLod1) {
  const clusters = [
    { x: CX - 33, z: CZ + 13 },
    { x: CX + 33, z: CZ + 12 },
    { x: CX - 33, z: CZ - 14 },
    { x: CX + 33, z: CZ - 13 },
    { x: CX - 23, z: CZ + 15 },
    { x: CX + 22, z: CZ + 15 },
  ];

  for (let ci = 0; ci < clusters.length; ci += 1) {
    const { x, z } = clusters[ci];
    g.ellipsoid(x, 1, z, 2.8, 1.4, 2.5, pal.grassDark, 'foliage');
    const bladeOffsets = [
      [-2, 4, 0],
      [2, 5, -1],
      [0, 6, 1],
      [-1, 5, -2],
      [1, 4, 2],
    ];
    for (let bi = 0; bi < bladeOffsets.length; bi += 1) {
      const [dx, topY, dz] = bladeOffsets[bi];
      strand(
        g,
        [
          [x + dx, 1, z + dz],
          [x + dx, topY, z + dz],
        ],
        bi % 2 === 0 ? pal.grassMid : pal.grassBright,
        0,
        'foliage'
      );
      if (bi < 3) {
        const flowerPal = (ci + bi) % 3 === 0
          ? pal.flowerLavender
          : (ci + bi) % 3 === 1
            ? pal.flowerYellow
            : pal.flowerWhite;
        g.set(x + dx, topY + 1, z + dz, flowerPal(x + dx, topY + 1, z + dz), 'foliage');
        if (!isLod1) {
          g.set(x + dx + 1, topY + 1, z + dz, flowerPal(x + dx + 1, topY + 1, z + dz), 'foliage');
          g.set(x + dx, topY + 2, z + dz, pal.flowerYellow(x + dx, topY + 2, z + dz), 'foliage');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    cedarMid: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x8f5934)),
    cedarDark: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x5e371e)),
    cedarLight: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0xb07546)),
    pegOak: paint('endgrain', 0xd1a366),

    strawGold: paint('plaster', 0xd9aa45),
    strawBright: paint('plaster', 0xedc664),
    strawShadow: paint('plaster', 0xa37624),
    ropeHemp: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x785527)),
    hiveInterior: paint('ashlar', 0x24170f),

    beeswaxGold: paint('glaze', 0xe0961e),
    beeswaxAmber: paint('glaze', 0xf2ba38),

    thatchOchre: ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0xc79238)),

    grassDark: paint('silk', 0x27571e),
    grassMid: paint('silk', 0x3d7f2c),
    grassBright: paint('silk', 0x5ba33e),
    flowerLavender: paint('silk', 0x8472db),
    flowerYellow: paint('plaster', 0xf2cc38),
    flowerWhite: paint('plaster', 0xfaf5e6),
  };

  // 1. Grounded cedar post frame, skids, knee braces, lower jar shelf & upper hive bench
  buildCedarFrameAndShelves(g, pal);

  // 2. Two coiled golden-straw woven skep beehives on the upper bench
  buildWovenSkepHive(g, pal, CX - 14, CZ - 1);
  buildWovenSkepHive(g, pal, CX + 14, CZ - 1);

  // 3. Sloped golden-ochre bundled thatch eaves roof with lashed ridge pole
  buildThatchEavesRoof(g, pal, isLod1);

  // 4. Wildflowers & grass tufts tucked around the post feet
  buildFootWildflowers(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
