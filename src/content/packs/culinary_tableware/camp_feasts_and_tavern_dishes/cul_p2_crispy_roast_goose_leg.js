/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_crispy_roast_goose_leg.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Tavern crispy roast goose leg feast: glazed olive-rim stoneware oval plate grounded flat
 * at gy = 0, braised purple red-cabbage slaw bed, gleaming amber-mahogany crispy-skinned
 * roast goose leg with cross-scored skin, exposed knuckle bone dressed with a pleated paper
 * frill, two golden potato dumplings, ruby plum-glaze drizzle, and a fresh parsley sprig.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_crispy_roast_goose_leg';

export const spec = Object.freeze({
  id: entryId,
  name: '脆皮烤鹅腿',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'single_plate' }),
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
        sizeM: Object.freeze([0.34, 0.12, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.12, 0.26]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 56;
const GRID_H = 22;
const GRID_D = 44;
const CX = 28;
const CZ = 22;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the flat grounded glazed olive-rim tavern stoneware oval plate
 * (gy = 0..5, bufMinY = 0).
 */
function buildStonewareOvalPlate(g, pal) {
  // Strictly flat grounded stoneware foot ring at gy = 0
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const dOut = Math.hypot(dx / 18.6, dz / 13.4);
      const dIn = Math.hypot(dx / 14.0, dz / 9.4);
      if (dOut <= 1.0 && dIn >= 1.0) {
        const x = CX + dx;
        const z = CZ + dz;
        g.set(x, 0, z, pal.stonewareFoot(x, 0, z), 'stone');
      }
    }
  }

  // Smooth oval plate body and well floor (gy = 1..2)
  for (let y = 1; y <= 2; y += 1) {
    const rx = y === 1 ? 21.4 : 23.0;
    const rz = y === 1 ? 15.6 : 16.8;
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isSpeck = y === 2 && hash2D(x, z, 11) > 0.92;
        const col = isSpeck
          ? pal.stonewareSpeck(x, y, z)
          : d > 0.86
            ? pal.stonewareWarm(x, y, z)
            : pal.stonewareCream(x, y, z);
        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // Flared stoneware rim with rich hand-dipped olive glaze band (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const t = (y - 3) / 2;
    const rOutX = 24.0 + t * 2.2;
    const rOutZ = 17.6 + t * 2.0;
    const rInX = 19.8 + t * 3.8;
    const rInZ = 14.2 + t * 3.2;

    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const dOut = Math.hypot(dx / rOutX, dz / rOutZ);
        const dIn = Math.hypot(dx / rInX, dz / rInZ);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isOliveBand = y >= 4 || dOut > 0.88;
        const isOliveEdge = y === 5 && dOut > 0.93;
        let col;
        if (isOliveEdge) {
          col = pal.oliveDark(x, y, z);
        } else if (isOliveBand) {
          col = hash2D(x, z, 23) > 0.72 ? pal.oliveLight(x, y, z) : pal.oliveMid(x, y, z);
        } else {
          col = pal.stonewareWarm(x, y, z);
        }
        g.set(x, y, z, col, 'glaze');
      }
    }
  }
}

/**
 * Builds a generous braised purple red-cabbage slaw bed nestled beneath and
 * around the roast goose leg, with fine curling shreds in LOD0.
 */
function buildRedCabbageSlaw(g, pal, isLod1) {
  const bx = CX - 4;
  const bz = CZ + 2;

  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const d = Math.hypot(dx / 13.8, dz / 9.8);
      const wobble = 0.14 * Math.sin(dx * 0.55 - dz * 0.65);
      if (d + wobble > 1.0) continue;

      const x = bx + dx;
      const z = bz + dz;
      // Keep cleanly inside plate well
      if (Math.hypot((x - CX) / 20.5, (z - CZ) / 14.8) > 1.0) continue;

      const dome = Math.max(0, 1.0 - d * d);
      const topY = Math.round(3.4 + 3.1 * dome + 0.5 * Math.sin(dx * 0.9 + dz * 0.7));
      for (let y = 3; y <= topY; y += 1) {
        const ribbon = Math.sin(dx * 1.15 + dz * 0.85 + y * 0.6);
        let col = pal.cabbageMid(x, y, z);
        let mat = 'foliage';
        if (ribbon > 0.68) {
          col = pal.cabbageVein(x, y, z);
        } else if (ribbon < -0.58) {
          col = pal.cabbageDeep(x, y, z);
        } else if (y === topY && hash2D(x, z, 41) > 0.72) {
          col = pal.cabbageGlaze(x, y, z);
          mat = 'glaze';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Fine braised cabbage shreds curling along the slaw rim (LOD0 only)
  if (!isLod1) {
    const shreds = [
      [[bx - 13, 4, bz + 3], [bx - 10, 5, bz + 6], [bx - 7, 4, bz + 8]],
      [[bx - 8, 5, bz + 7], [bx - 4, 5, bz + 9], [bx, 4, bz + 9]],
      [[bx - 14, 4, bz - 2], [bx - 12, 5, bz + 1], [bx - 10, 5, bz + 4]],
      [[bx + 2, 4, bz + 8], [bx + 5, 5, bz + 7], [bx + 8, 4, bz + 5]],
      [[bx - 11, 5, bz - 6], [bx - 8, 6, bz - 8], [bx - 4, 5, bz - 8]],
    ];
    for (let i = 0; i < shreds.length; i += 1) {
      strand(g, shreds[i], i % 2 === 0 ? pal.cabbageVein : pal.cabbageMid, 0, 'foliage');
    }
  }
}

/**
 * Sculpts the gleaming amber-mahogany crispy-skinned roast goose leg with
 * cross-scored skin on the plump thigh, tapered drumstick, exposed roasted
 * knuckle bone, and a pleated white paper frill (papillote).
 */
function buildRoastGooseLeg(g, pal, isLod1) {
  // 1. Plump roasted goose thigh with cross-scored amber-mahogany crispy skin
  const tx = CX - 5.5;
  const ty = 8.4;
  const tz = CZ - 1.5;
  const cosA = Math.cos(-0.24);
  const sinA = Math.sin(-0.24);

  for (let y = 5; y <= 14; y += 1) {
    for (let z = CZ - 10; z <= CZ + 8; z += 1) {
      for (let x = CX - 16; x <= CX + 6; x += 1) {
        const dx = x - tx;
        const dy = y - ty;
        const dz = z - tz;
        const u = dx * cosA - dz * sinA;
        const v = dx * sinA + dz * cosA;

        // Asymmetric plump thigh contour (broader at rear hip, tapering toward knee)
        const taper = u > 0 ? 1.0 - 0.14 * (u / 8.5) : 1.0 + 0.08 * (-u / 8.5);
        const rx = 8.8;
        const ry = 4.35 * taper;
        const rz = 6.2 * taper;
        const dist = Math.hypot(u / rx, dy / ry, v / rz);
        if (dist > 1.0) continue;

        const isTopSkin = dy > 1.2 && dist > 0.74;
        let col = pal.gooseMahogany(x, y, z);

        if (isTopSkin) {
          // Diamond cross-scored crispy skin pattern
          const sA = Math.abs((((u * 0.74 + v * 0.67) % 3.6) + 3.6) % 3.6 - 1.8);
          const sB = Math.abs((((u * 0.67 - v * 0.74) % 3.6) + 3.6) % 3.6 - 1.8);
          const isScoreLine = sA < 0.38 || sB < 0.38;
          const isCrispRidge = !isScoreLine && dy > 2.2;

          if (isScoreLine) {
            col = pal.gooseScoreDark(x, y, z);
          } else if (isCrispRidge) {
            col = pal.gooseAmberCrisp(x, y, z);
          } else {
            col = pal.gooseMahogany(x, y, z);
          }
        } else if (dy < -1.0) {
          col = pal.gooseDeepRoast(x, y, z);
        }

        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // 2. Tapered roast drumstick extending from knee joint toward front-right
  const drumSteps = 12;
  for (let i = 0; i <= drumSteps; i += 1) {
    const t = i / drumSteps;
    const cx = CX + 0.5 + t * 10.5;
    const cy = 8.8 + t * 3.2 + Math.sin(t * Math.PI) * 0.6;
    const cz = CZ - 0.5 + t * 3.0;
    const rRad = 4.2 * (1 - t * 0.56);
    const colFn = i % 3 === 0 ? pal.gooseAmberCrisp : t > 0.78 ? pal.gooseDeepRoast : pal.gooseMahogany;
    g.ellipsoid(cx, cy, cz, rRad * 1.05, rRad * 0.92, rRad * 0.95, colFn, 'glaze');
  }

  // Seared tendon collar where meat meets the exposed drumstick bone
  g.ellipsoid(CX + 11.4, 12.1, CZ + 2.6, 1.8, 1.6, 1.6, pal.gooseScoreDark);

  // 3. Exposed roasted ivory knuckle bone extending upward-right
  strand(
    g,
    [
      [CX + 11, 12, CZ + 3],
      [CX + 14, 13, CZ + 3],
      [CX + 17, 15, CZ + 4],
    ],
    pal.boneIvory,
    0.85
  );
  // Twin knuckle condyle knobs at bone tip
  g.ellipsoid(CX + 17.5, 15.6, CZ + 3.4, 1.25, 1.15, 1.15, pal.boneTip);
  g.ellipsoid(CX + 17.6, 14.5, CZ + 4.7, 1.2, 1.1, 1.1, pal.boneShade);

  // 4. Pleated white paper frill (papillote) cuff wrapped around the knuckle bone
  const fx = CX + 15.6;
  const fy = 14.1;
  const fz = CZ + 3.7;
  // Direction axis along bone: approx (0.86, 0.45, 0.22)
  const pleats = 10;
  for (let ring = 0; ring <= 4; ring += 1) {
    const axial = -1.4 + ring * 0.85;
    const radius = 1.65 + ring * 0.42;
    const samples = isLod1 ? 16 : 24;
    for (let k = 0; k < samples; k += 1) {
      const phi = (k / samples) * Math.PI * 2;
      const pleatMod = ring >= 2 ? 0.38 * Math.cos(pleats * phi) : 0;
      const r = radius + pleatMod;
      // Local orthonormal basis perpendicular to bone axis
      const px = Math.round(fx + axial * 0.86 - r * 0.44 * Math.cos(phi) - r * 0.2 * Math.sin(phi));
      const py = Math.round(fy + axial * 0.45 + r * 0.88 * Math.cos(phi));
      const pz = Math.round(fz + axial * 0.22 + r * 0.96 * Math.sin(phi));
      if (py >= GRID_H - 1) continue;
      const col = Math.cos(pleats * phi) > 0.1 ? pal.paperWhite(px, py, pz) : pal.paperShadow(px, py, pz);
      g.set(px, py, pz, col, 'fabric');
    }
  }
}

/**
 * Sculpts two plump golden potato dumplings (Kartoffelklöße) in the back-right
 * quadrant of the plate, garnished with toasted breadcrumb specks.
 */
function buildPotatoDumplings(g, pal, isLod1) {
  const dumplings = [
    { x: CX + 11, z: CZ - 6, r0: 3.1, r1: 4.1, r2: 3.9, r3: 2.8, topY: 9 },
    { x: CX + 4, z: CZ - 9, r0: 2.9, r1: 3.8, r2: 3.6, r3: 2.5, topY: 8 },
  ];

  for (const d of dumplings) {
    lathe(
      g,
      d.x,
      d.z,
      [
        [3, d.r0],
        [4, d.r1 - 0.3],
        [5, d.r1],
        [6, d.r2],
        [7, d.r3 + 0.5],
        [d.topY, d.r3 - 0.8],
      ],
      pal.dumplingGold
    );
    // Soft luminous dumpling crown highlight
    g.ellipsoid(d.x - 0.5, d.topY, d.z - 0.5, 1.8, 0.75, 1.8, pal.dumplingLight);

    // Toasted buttered breadcrumb & micro herb garnish on top (LOD0 only)
    if (!isLod1) {
      const crumbs = [
        [d.x, d.topY + 1, d.z],
        [d.x + 1, d.topY + 1, d.z - 1],
        [d.x - 1, d.topY + 1, d.z + 1],
        [d.x + 2, d.topY, d.z + 1],
        [d.x - 2, d.topY, d.z - 1],
      ];
      for (let i = 0; i < crumbs.length; i += 1) {
        const [cx, cy, cz] = crumbs[i];
        const col = i === 0 ? pal.parsleyBright(cx, cy, cz) : pal.crumbToasted(cx, cy, cz);
        g.set(cx, cy, cz, col, i === 0 ? 'foliage' : 'plaster');
      }
    }
  }
}

/**
 * Adds a glossy ruby plum-glaze pool on the plate floor and sleek glaze ribbons
 * draped over the goose thigh and potato dumplings.
 */
function buildRubyPlumGlaze(g, pal) {
  // Glossy plum-glaze pool on the plate floor beside the drumstick and dumplings (gy = 3)
  for (let dz = -7; dz <= 9; dz += 1) {
    for (let dx = 1; dx <= 17; dx += 1) {
      const x = CX + dx;
      const z = CZ + dz;
      const d1 = Math.hypot((dx - 10.5) / 6.2, (dz - 2.2) / 5.4);
      const d2 = Math.hypot((dx - 6.0) / 4.4, (dz + 3.2) / 3.8);
      const wave = 0.14 * Math.sin(dx * 0.65 + dz * 0.8);
      if (Math.min(d1, d2) + wave > 1.0) continue;
      if (Math.hypot(dx / 20.2, dz / 14.4) > 1.0) continue;
      // Only coat open plate floor at gy = 3
      if (g.isSolid(x, 4, z)) continue;

      const isSheen = hash2D(x, z, 71) > 0.78;
      const col = isSheen
        ? pal.plumHighlight(x, 3, z)
        : Math.min(d1, d2) > 0.75
          ? pal.plumDeep(x, 3, z)
          : pal.plumRuby(x, 3, z);
      g.set(x, 3, z, col, 'glaze');
    }
  }

  // Glossy ruby plum-glaze drizzle ribbon across the goose thigh and down onto the plate
  strand(
    g,
    [
      [CX - 10, 12, CZ - 4],
      [CX - 7, 13, CZ - 2],
      [CX - 3, 13, CZ - 1],
      [CX + 1, 12, CZ + 1],
      [CX + 5, 11, CZ + 2],
    ],
    pal.plumRuby,
    0,
    'glaze'
  );
  // Secondary thin glaze accent across the larger potato dumpling
  strand(
    g,
    [
      [CX + 9, 9, CZ - 8],
      [CX + 11, 10, CZ - 6],
      [CX + 13, 8, CZ - 4],
      [CX + 14, 4, CZ - 2],
    ],
    pal.plumDeep,
    0,
    'glaze'
  );
}

/**
 * Places a fresh curly green parsley sprig tucked beside the roast drumstick
 * and plum-glaze pool, with micro leaf tips simplified in LOD1.
 */
function buildParsleySprig(g, pal, isLod1) {
  // Main curved parsley stem
  strand(
    g,
    [
      [CX + 5, 4, CZ + 6],
      [CX + 8, 5, CZ + 7],
      [CX + 11, 6, CZ + 6],
      [CX + 14, 7, CZ + 4],
    ],
    pal.parsleyStem,
    0,
    'foliage'
  );

  // Three ruffled curly parsley leaf clusters along the sprig
  const clusters = [
    { x: CX + 9, y: 6, z: CZ + 8, r: 1.6 },
    { x: CX + 12, y: 7, z: CZ + 6, r: 1.8 },
    { x: CX + 15, y: 8, z: CZ + 4, r: 1.5 },
  ];
  for (const c of clusters) {
    g.ellipsoid(c.x, c.y, c.z, c.r, 1.0, c.r, pal.parsleyMid, 'foliage');
    g.set(c.x, c.y + 1, c.z, pal.parsleyBright(c.x, c.y + 1, c.z), 'foliage');
    if (!isLod1) {
      g.set(c.x + 1, c.y + 1, c.z - 1, pal.parsleyBright(c.x + 1, c.y + 1, c.z - 1), 'foliage');
      g.set(c.x - 1, c.y + 1, c.z + 1, pal.parsleyStem(c.x - 1, c.y + 1, c.z + 1), 'foliage');
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const pal = {
    stonewareFoot: paint('ashlar', 0xb09f86),
    stonewareCream: paint('glaze', 0xe8dfd0),
    stonewareWarm: paint('glaze', 0xd6cab6),
    stonewareSpeck: paint('ashlar', 0x7d6e5c),
    oliveMid: paint('glaze', 0x526939),
    oliveDark: paint('glaze', 0x394a26),
    oliveLight: paint('glaze', 0x6f874e),

    cabbageMid: paint('silk', 0x66214b),
    cabbageDeep: paint('silk', 0x421332),
    cabbageVein: paint('silk', 0xb86090),
    cabbageGlaze: paint('glaze', 0x802658),

    gooseMahogany: paint('glaze', 0x944018),
    gooseAmberCrisp: paint('glaze', 0xc96822),
    gooseDeepRoast: paint('glaze', 0x69270e),
    gooseScoreDark: paint('ashlar', 0x3b1508),

    boneIvory: paint('plaster', 0xe6dac2),
    boneTip: paint('plaster', 0xf2ead8),
    boneShade: paint('plaster', 0xc9b899),

    paperWhite: paint('silk', 0xfaf6ee),
    paperShadow: paint('silk', 0xe0d7c8),

    dumplingGold: paint('plaster', 0xe3be62),
    dumplingLight: paint('silk', 0xf2d788),
    crumbToasted: paint('plaster', 0x9c5c1e),

    plumRuby: paint('glaze', 0x821630),
    plumDeep: paint('glaze', 0x540c1d),
    plumHighlight: paint('glaze', 0xb52646),

    parsleyStem: paint('silk', 0x265e22),
    parsleyMid: paint('silk', 0x3a8530),
    parsleyBright: paint('silk', 0x5eb848),
  };

  // 1. Flat grounded glazed olive-rim tavern stoneware oval plate (gy = 0)
  buildStonewareOvalPlate(g, pal);

  // 2. Braised purple red-cabbage slaw bed
  buildRedCabbageSlaw(g, pal, isLod1);

  // 3. Gleaming amber-mahogany crispy roast goose leg, knuckle bone & paper frill
  buildRoastGooseLeg(g, pal, isLod1);

  // 4. Two golden potato dumplings with toasted breadcrumb garnish
  buildPotatoDumplings(g, pal, isLod1);

  // 5. Ruby plum-glaze pool and drizzle ribbons
  buildRubyPlumGlaze(g, pal);

  // 6. Fresh curly green parsley sprig
  buildParsleySprig(g, pal, isLod1);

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
