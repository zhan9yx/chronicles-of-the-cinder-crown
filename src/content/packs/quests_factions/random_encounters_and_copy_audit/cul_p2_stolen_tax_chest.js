/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/cul_p2_stolen_tax_chest.js
 * Stolen Tax Chest: heavy municipal/crown dark-oak strongbox grounded on iron-bound
 * skid feet at gy = 0, reinforced with wide riveted wrought-iron bands, painted royal-blue
 * and gold heraldic tax-bureau crest on the flat-topped lid, pried-open bent brass hasp,
 * snapped iron padlock, torn crimson wax ribbon seal draped across the front, muddy
 * road-splatter along the lower edge, and heavy iron pole-carrying loops on both ends.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c6_enc_stolen_tax_chest';

export const spec = Object.freeze({
  id: entryId,
  name: '被劫税银铁箱',
  category: 'furnishing',
  subCategory: 'encounter_chest',
  voxelSizeMeters: 0.012,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'tax_coffer',
  storageProfile: Object.freeze({ kind: 'tax_coffer', slots: 6 }),
  articulationMetadata: Object.freeze({ lidHinge: 'rear_top_edge', state: 'pried_hasp_damaged' }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stolen_tax_chest_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.32, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'tax_coffer_storage',
    kind: 'storage',
    socket: 'sock_stolen_tax_chest_front',
    at: [0, 0.24, 0],
    slots: 6,
    accepts: ['coin_pouch', 'wax_seal', 'book', 'curio', 'small_prop'],
  },
  {
    id: 'tax_seal_clue',
    kind: 'clue',
    socket: 'sock_stolen_tax_chest_front',
    at: [0, 0.30, 0.24],
  }
);

const VS = 0.012;

function hash01(x, y, z, seed = 97) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildStrongboxStructure(g, isLod1) {
  const oak = paint('timber', 0x4c301c);
  const darkOak = paint('timber', 0x341f11);
  const iron = paint('metal', 0x2b2e37);
  const gunmetal = paint('metal', 0x424756);
  const rivetSteel = 0x676f82;

  // Strictly flat grounded iron-bound transport skid feet at gy = 0..3 (bufMinY = 0)
  for (const [x0, x1] of [[11, 18], [51, 58]]) {
    g.box(x0, 0, 7, x1, 2, 38, darkOak, 1);
    // Iron skid shoes clamping front & back ends of each runner
    g.box(x0, 0, 7, x1, 3, 10, iron, 'hammered_iron');
    g.box(x0, 0, 35, x1, 3, 38, iron, 'hammered_iron');
  }
  // Underside structural cross-beams at gy = 2..3
  g.box(19, 2, 10, 50, 3, 13, darkOak, 1);
  g.box(19, 2, 32, 50, 3, 35, darkOak, 1);

  // Main dark-oak tax strongbox vault (x = 9..60, y = 3..29, z = 8..37)
  g.box(9, 3, 8, 60, 29, 37, oak, 1);
  // Horizontal oak plank joinery seams
  for (const sy of [10, 17, 24]) {
    g.box(9, sy, 8, 60, sy, 8, darkOak, 1);
    g.box(9, sy, 37, 60, sy, 37, darkOak, 1);
    g.box(9, sy, 8, 9, sy, 37, darkOak, 1);
    g.box(60, sy, 8, 60, sy, 37, darkOak, 1);
  }

  // Slightly pried-ajar lid seam gap at y = 30
  g.box(10, 30, 9, 59, 30, 36, 0x211712, 1);

  // Flat-topped bevelled dark-oak lid (x = 8..61, y = 31..40, z = 7..38)
  g.box(8, 31, 7, 61, 38, 38, oak, 1);
  g.box(10, 39, 9, 59, 40, 36, oak, 1);

  // Perimeter wrought-iron armor skirt (y = 3..6), vault collar (y = 26..29), and lid rim (y = 31..34)
  const collarBands = [
    [3, 6],
    [26, 29],
    [31, 34],
  ];
  for (const [y0, y1] of collarBands) {
    g.box(8, y0, 7, 61, y1, 8, iron, 'hammered_iron');
    g.box(8, y0, 37, 61, y1, 38, iron, 'hammered_iron');
    g.box(8, y0, 7, 9, y1, 38, iron, 'hammered_iron');
    g.box(60, y0, 7, 61, y1, 38, iron, 'hammered_iron');
  }

  // Reinforced vertical corner iron plates (y = 3..39)
  const corners = [
    [8, 12, 7, 11],
    [57, 61, 7, 11],
    [8, 12, 34, 38],
    [57, 61, 34, 38],
  ];
  for (const [x0, x1, z0, z1] of corners) {
    g.box(x0, 3, z0, x1, 38, z1, gunmetal, 'hammered_iron');
  }

  // Wide vertical wrought-iron strapping bands wrapping front, flat lid top, and back
  const straps = [
    [19, 22],
    [33, 36],
    [47, 50],
  ];
  for (const [x0, x1] of straps) {
    // Front & back vertical runs
    g.box(x0, 3, 7, x1, 38, 7, gunmetal, 'hammered_iron');
    g.box(x0, 3, 38, x1, 38, 38, gunmetal, 'hammered_iron');
    // Flat lid top crossover (leave center bay open for heraldic crest on x = 33..36)
    if (x0 === 33) {
      g.box(x0, 39, 8, x1, 41, 13, gunmetal, 'hammered_iron');
      g.box(x0, 39, 32, x1, 41, 37, gunmetal, 'hammered_iron');
    } else {
      g.box(x0, 39, 8, x1, 41, 37, gunmetal, 'hammered_iron');
    }
  }

  // Heavy forged rear barrel hinges along rear top edge (z = 6..7, y = 28..33)
  for (const [hx0, hx1] of [[18, 23], [46, 51]]) {
    g.box(hx0, 28, 6, hx1, 33, 7, gunmetal, 'hammered_iron');
    g.box(hx0 - 1, 30, 6, hx1 + 1, 31, 6, rivetSteel, 'hammered_iron');
  }

  // Rivet studs along wrought-iron bands (LOD0 only)
  if (!isLod1) {
    for (let x = 10; x <= 59; x += 5) {
      g.set(x, 5, 39, rivetSteel, 'hammered_iron');
      g.set(x, 28, 39, rivetSteel, 'hammered_iron');
      g.set(x, 33, 39, rivetSteel, 'hammered_iron');
      g.set(x, 5, 6, rivetSteel, 'hammered_iron');
      g.set(x, 28, 6, rivetSteel, 'hammered_iron');
    }
    for (let y = 9; y <= 24; y += 4) {
      for (const rx of [10, 20, 48, 59]) {
        g.set(rx, y, 39, rivetSteel, 'hammered_iron');
        g.set(rx, y, 6, rivetSteel, 'hammered_iron');
      }
    }
    for (let z = 11; z <= 34; z += 5) {
      g.set(20, 42, z, rivetSteel, 'hammered_iron');
      g.set(48, 42, z, rivetSteel, 'hammered_iron');
    }
  }
}

function buildHeraldicTaxCrest(g) {
  // Painted royal-blue & gold heraldic tax-bureau shield crest on the flat-topped lid (x = 24..45, z = 14..31, y = 40..41)
  const cx = 34.5;
  for (let z = 14; z <= 31; z += 1) {
    const t = (z - 14) / 17;
    const halfW = t < 0.55 ? 9.5 : 9.5 * (1 - ((t - 0.55) / 0.45) * 0.78);
    for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x += 1) {
      const dx = Math.abs(x - cx);
      const isBorder = z === 14 || z === 31 || dx >= halfW - 1.3;
      const isCrown = z >= 17 && z <= 20 && dx <= 4.2 && (z === 20 || Math.round(dx) % 2 === 0);
      const isScaleBar = (z === 23 && dx <= 5.5) || (dx <= 0.8 && z >= 21 && z <= 28);
      const isScalePan = z >= 25 && z <= 27 && dx >= 3.5 && dx <= 6.2;
      const scuff = hash01(x, 41, z, 31) > 0.91;

      let col = (x + z) % 2 === 0 ? 0x1e3f7a : 0x264c91;
      if (scuff) {
        col = 0x5c422c;
      } else if (isBorder) {
        col = (x + z) % 2 === 0 ? 0xd9a73b : 0xf0c960;
      } else if (isCrown || isScaleBar || isScalePan) {
        col = 0xf2cd66;
      }
      g.set(x, 41, z, col, 1);
    }
  }
}

function buildPriedHaspLockAndSeal(g, isLod1) {
  const gunmetal = paint('metal', 0x424756);
  const iron = paint('metal', 0x2b2e37);
  const brass = paint('metal', 0xcf9f42);
  const brightBrass = 0xebc86e;

  // Splintered bright oak pry-marks around front lockplate (story clue)
  g.box(31, 22, 37, 38, 29, 37, (x, y, z) => ((x + y) % 2 === 0 ? 0x8f6239 : 0xa8784a), 1);

  // Heavy front brass lockplate (x = 32..37, y = 21..27, z = 38..39)
  g.box(32, 21, 38, 37, 27, 39, brass, 'hammered_iron');
  // Bent iron staple protruding from lockplate
  g.box(34, 23, 39, 35, 25, 41, gunmetal, 'hammered_iron');

  // Pried-open bent brass hasp strap curling outward from the lid (y = 34 down to 25, z = 39..43)
  strand(
    g,
    [
      [34.5, 34, 39],
      [34.5, 31, 39.5],
      [34.5, 28, 41],
      [35.0, 25.5, 42.5],
      [35.5, 24.5, 43.5],
    ],
    brass,
    1.15,
    'hammered_iron'
  );
  g.set(35, 25, 44, brightBrass, 'hammered_iron');

  // Snapped iron padlock hanging askew from staple (x = 32..37, y = 14..23, z = 40..42)
  // One side of shackle still hooked, the other snapped open with bright steel fracture glint
  strand(
    g,
    [
      [33, 19, 41],
      [33, 22, 41],
      [34, 23, 41],
      [35, 23, 41],
    ],
    gunmetal,
    0,
    'hammered_iron'
  );
  // Broken sheared shackle stub sticking out to the right
  g.set(36, 20, 41, gunmetal, 'hammered_iron');
  g.set(37, 21, 41, 0x9ea7b8, 'hammered_iron');

  // Heavy square iron padlock body tilted slightly
  g.box(32, 14, 40, 37, 19, 42, iron, 'hammered_iron');
  g.box(33, 15, 42, 36, 18, 42, gunmetal, 'hammered_iron');
  g.set(34, 16, 42, 0x1a1c22, 'hammered_iron');
  g.set(35, 16, 42, 0x1a1c22, 'hammered_iron');

  // Torn crimson wax ribbon seal draped crookedly across the front (x = 24..30, y = 16..34, z = 38..40)
  strand(
    g,
    [
      [27, 34, 39],
      [27, 30, 39],
      [26, 26, 39],
      [25, 22, 39],
      [24, 17, 38.5],
    ],
    (x, y, z) => (y % 2 === 0 ? 0x8f1c25 : 0xad2631),
    0.75,
    1
  );

  // Torn two-piece glossy crimson wax seal split across the pried lid seam (y = 30)
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 3.1) continue;
      // Split gap right across y = 30 where lid was pried
      if (dy === 0 || (dy === -1 && dx > 0)) continue;
      const wx = 27 + dx;
      const wy = 30 + dy;
      const col = r >= 2.2 ? 0xc4252e : (dx + dy) % 2 === 0 ? 0x9c1a20 : 0x781217;
      g.set(wx, wy, 39, col, 'glazed_ceramic');
      if (r <= 2.3) g.set(wx, wy, 40, col, 'glazed_ceramic');
    }
  }

  // Scattered fallen wax crumbs on front lower ledge (LOD0 only)
  if (!isLod1) {
    g.set(26, 7, 39, 0xa61d24, 'glazed_ceramic');
    g.set(28, 7, 39, 0x87151b, 'glazed_ceramic');
  }
}

function buildPoleCarryingLoops(g) {
  const iron = paint('metal', 0x2b2e37);
  const gunmetal = paint('metal', 0x424756);

  // Heavy forged-iron pole-carrying loops bolted to left (-X) and right (+X) ends
  for (const side of [-1, 1]) {
    const wallX = side < 0 ? 8 : 61;
    const midX = side < 0 ? 5 : 64;
    const outX = side < 0 ? 2 : 67;

    // Mounting reinforcement plates
    g.box(wallX, 17, 16, wallX, 24, 29, gunmetal, 'hammered_iron');

    // Heavy horizontal iron loop ring large enough for a wooden carrying pole
    strand(
      g,
      [
        [wallX, 22, 18],
        [midX, 23, 18],
        [outX, 22, 19],
        [outX, 18, 22.5],
        [outX, 22, 26],
        [midX, 23, 27],
        [wallX, 22, 27],
      ],
      iron,
      1.25,
      'hammered_iron'
    );
  }
}

function buildMudSplatter(g, isLod1) {
  // Muddy road-splatter caked along the lower perimeter (y = 0..11)
  const mudColors = [0x4d3a28, 0x5e4833, 0x3b2c1e, 0x705940];
  for (let y = 0; y <= (isLod1 ? 8 : 12); y += 1) {
    const threshold = y <= 3 ? 0.42 : y <= 6 ? 0.62 : y <= 8 ? 0.78 : 0.90;
    for (let x = 8; x <= 61; x += 1) {
      for (const z of [7, 8, 37, 38]) {
        if (!g.isSolid(x, y, z)) continue;
        const h = hash01(x, y, z, 151);
        if (h > threshold) {
          const col = mudColors[Math.floor(hash01(x, y, z, 173) * mudColors.length)];
          g.set(x, y, z, col, 1);
        }
      }
    }
    for (let z = 8; z <= 37; z += 1) {
      for (const x of [8, 9, 60, 61]) {
        if (!g.isSolid(x, y, z)) continue;
        const h = hash01(x, y, z, 163);
        if (h > threshold) {
          const col = mudColors[Math.floor(hash01(x, y, z, 181) * mudColors.length)];
          g.set(x, y, z, col, 1);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(70, 46, 46, VS);

  buildStrongboxStructure(g, isLod1);
  buildHeraldicTaxCrest(g);
  buildPriedHaspLockAndSeal(g, isLod1);
  buildPoleCarryingLoops(g);
  buildMudSplatter(g, isLod1);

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
