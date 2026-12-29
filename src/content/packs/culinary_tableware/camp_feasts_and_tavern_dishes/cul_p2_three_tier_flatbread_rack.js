/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_three_tier_flatbread_rack.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Artisan bakery and tavern 3-tier slatted hardwood and wrought-iron flatbread cooling
 * rack: empty-ready open shelves at 0.12m, 0.32m, and 0.52m, twin arched oak A-frame
 * side standards grounded at gy = 0, brass tie-rods with end-nuts, three slatted
 * beechwood cooling shelves with raised rear stop-bars and woven-linen shelf liners,
 * forged-iron corner scroll brackets, and a double-sided carved bakery crest finial.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c6_feast_three_tier_flatbread_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '三层薄饼置物架',
  category: 'furnishing',
  subCategory: 'culinary_rack',
  voxelSizeMeters: 0.008,
  serving: Object.freeze({ portions: 6, style: 'tiered_rack' }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'pastry_display_rack',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_flatbread_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.42, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.64 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  displayPort(
    'tier_bottom',
    'sock_flatbread_rack_front',
    [0, 0.12, 0],
    [0.42, 0.16, 0.30],
    ['pastry', 'plate', 'small_prop'],
    'surface'
  ),
  displayPort(
    'tier_mid',
    'sock_flatbread_rack_front',
    [0, 0.32, 0],
    [0.38, 0.16, 0.28],
    ['pastry', 'plate', 'small_prop'],
    'surface'
  ),
  displayPort(
    'tier_top',
    'sock_flatbread_rack_front',
    [0, 0.52, 0],
    [0.34, 0.18, 0.26],
    ['pastry', 'plate', 'small_prop'],
    'surface'
  )
);

const VS = 0.008;
const GRID_W = 64;
const GRID_H = 82;
const GRID_D = 46;
const CX = 32;
const CZ = 23;

/**
 * Computes half-width X offset of the tapered A-frame upright centerline at height y.
 */
function frameHalfX(y) {
  const t = Math.max(0, Math.min(1, y / 66));
  return 27.5 - 4.5 * t;
}

/**
 * Computes half-depth Z offset of the front/back A-frame legs at height y.
 */
function frameHalfZ(y) {
  const t = Math.max(0, Math.min(1, y / 66));
  return 18.5 - 4.5 * t;
}

/**
 * Builds twin arched oak A-frame side standards grounded at gy = 0 with wrought-iron
 * foot shoes, cross-rails, brass tie-rods, and forged-iron corner scroll brackets.
 */
function buildSideStandardsAndHardware(g, pal, isLod1) {
  for (const sideX of [-1, 1]) {
    // Front and rear tapered carved oak uprights rising from gy = 0 to gy = 66
    for (const sideZ of [-1, 1]) {
      // Grounded flared oak pad foot & wrought-iron foot shoe at gy = 0..2
      const fx = Math.round(CX + sideX * frameHalfX(0));
      const fz = Math.round(CZ + sideZ * frameHalfZ(0));
      g.box(fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, pal.ironDark, 'metal');
      g.box(fx - 1, 2, fz - 1, fx + 1, 3, fz + 1, pal.oakDark, 1);

      // Continuous tapered oak leg column (gy = 3..66)
      for (let y = 3; y <= 66; y += 1) {
        const lx = Math.round(CX + sideX * frameHalfX(y));
        const lz = Math.round(CZ + sideZ * frameHalfZ(y));
        const cFn = y % 12 === 0 ? pal.oakDark : pal.oakMid;
        g.box(lx - 1, y, lz - 1, lx + 1, y, lz + 1, cFn, 1);
      }
    }

    // Graceful semicircular carved oak arch crowning each side standard (gy = 66..74)
    const topX = Math.round(CX + sideX * frameHalfX(66));
    const topHalfZ = frameHalfZ(66);
    const archPts = [];
    for (let i = 0; i <= 16; i += 1) {
      const ang = (i / 16) * Math.PI;
      archPts.push([
        topX,
        66 + Math.sin(ang) * 7.2,
        CZ + Math.cos(ang) * topHalfZ,
      ]);
    }
    strand(g, archPts, pal.oakMid, 1.05, 1);

    // Lower oak side stretcher rail at gy = 5..6
    const lxLow = Math.round(CX + sideX * frameHalfX(5));
    const hzLow = Math.round(frameHalfZ(5));
    g.box(lxLow - 1, 5, CZ - hzLow, lxLow + 1, 6, CZ + hzLow, pal.oakDark, 1);

    // Side oak support ledgers under each of the 3 tiers
    for (const tierY of [13, 38, 63]) {
      const lx = Math.round(CX + sideX * frameHalfX(tierY));
      const hz = Math.round(frameHalfZ(tierY));
      g.box(lx - 1, tierY - 1, CZ - hz, lx + 1, tierY, CZ + hz, pal.oakDark, 1);

      // Forged-iron C-scroll corner brackets beneath front and back ends of each shelf
      for (const sideZ of [-1, 1]) {
        const bz = Math.round(CZ + sideZ * (hz - 2));
        const scrollPts = [
          [lx - sideX * 1.5, tierY - 6, bz],
          [lx - sideX * 2.5, tierY - 4, bz],
          [lx - sideX * 4.5, tierY - 2, bz],
          [lx - sideX * 7.0, tierY - 1, bz],
        ];
        strand(g, scrollPts, pal.ironMid, 0.55, 'metal');

        // Small inward C-curl accent on the iron bracket
        if (!isLod1) {
          const curlX = Math.round(lx - sideX * 4);
          g.set(curlX, tierY - 4, bz, pal.ironHighlight(curlX, tierY - 4, bz), 'metal');
          // Tiny brass corner rivet on the outer upright face
          g.set(lx + sideX * 2, tierY - 1, bz, pal.brassBright(lx + sideX * 2, tierY - 1, bz), 'metal');
        }
      }
    }
  }

  // Turned burnished brass tie-rods joining the left and right A-frames along the rear & lower base
  const tieRods = [
    { y: 6, zOff: -16 },
    { y: 6, zOff: 16 },
    { y: 31, zOff: -15 },
    { y: 56, zOff: -14 },
  ];
  for (const rod of tieRods) {
    const hx = Math.round(frameHalfX(rod.y));
    const rz = CZ + rod.zOff;
    g.box(CX - hx - 2, rod.y, rz, CX + hx + 2, rod.y + 1, rz, pal.brassMid, 'metal');
    // Hexagonal brass end-nuts protruding on both outer cheeks
    for (const sideX of [-1, 1]) {
      const nx = CX + sideX * (hx + 2);
      g.box(nx, rod.y - 1, rz - 1, nx, rod.y + 1, rz + 1, pal.brassBright, 'metal');
    }
  }
}

/**
 * Builds the 3 empty-ready slatted beechwood cooling shelves at gy = 14 (0.12m),
 * gy = 39 (0.32m), and gy = 64 (0.52m), complete with raised rear stop-bars and
 * woven-linen shelf liners with ochre selvedge borders.
 */
function buildSlattedShelves(g, pal, isLod1) {
  const tiers = [
    { topY: 14, halfW: 25, halfD: 16 },
    { topY: 39, halfW: 23, halfD: 14 },
    { topY: 64, halfW: 21, halfD: 12 },
  ];

  for (const tier of tiers) {
    const { topY, halfW, halfD } = tier;
    const baseY = topY - 1;

    // 1. Beechwood perimeter frame rails (front, back, left, right) at gy = baseY..topY
    g.box(CX - halfW, baseY, CZ - halfD, CX + halfW, topY, CZ - halfD + 1, pal.beechMid, 1);
    g.box(CX - halfW, baseY, CZ + halfD - 1, CX + halfW, topY, CZ + halfD, pal.beechLight, 1);
    g.box(CX - halfW, baseY, CZ - halfD, CX - halfW + 1, topY, CZ + halfD, pal.beechMid, 1);
    g.box(CX + halfW - 1, baseY, CZ - halfD, CX + halfW, topY, CZ + halfD, pal.beechMid, 1);

    // 2. Parallel slatted beechwood cooling bars running along X at gy = baseY
    for (let dz = -halfD + 2; dz <= halfD - 2; dz += 1) {
      const isGap = (dz + halfD) % 3 === 0;
      if (isGap) continue;
      const slatFn = (dz + halfD) % 2 === 0 ? pal.beechLight : pal.beechMid;
      g.box(CX - halfW + 2, baseY, CZ + dz, CX + halfW - 2, baseY, CZ + dz, slatFn, 1);
    }

    // 3. Woven-linen shelf liner resting cleanly across the slats at gy = topY
    const linerW = halfW - 2;
    const linerD = halfD - 2;
    for (let dz = -linerD; dz <= linerD; dz += 1) {
      for (let dx = -linerW; dx <= linerW; dx += 1) {
        const x = CX + dx;
        const z = CZ + dz;
        const isSelvedgeStripe = Math.abs(Math.abs(dz) - (linerD - 2)) === 0;
        const isWeaveCross = !isLod1 && ((dx + dz) & 1) === 0;

        let cFn = pal.linenCream;
        if (isSelvedgeStripe) {
          cFn = pal.linenStripe;
        } else if (Math.abs(dx) === linerW || Math.abs(dz) === linerD) {
          cFn = pal.linenHem;
        } else if (isWeaveCross) {
          cFn = pal.linenWeave;
        }
        g.set(x, topY, z, cFn(x, topY, z), 'fabric');
      }
    }

    // 4. Raised rear stop-bar along the back edge (dz = -halfD) with brass end-collars
    const stopZ = CZ - halfD;
    g.box(CX - halfW + 1, topY + 2, stopZ, CX + halfW - 1, topY + 3, stopZ, pal.beechDark, 1);
    for (const postDx of [-halfW + 2, 0, halfW - 2]) {
      g.box(CX + postDx, topY + 1, stopZ, CX + postDx, topY + 2, stopZ, pal.brassMid, 'metal');
    }
  }
}

/**
 * Builds the double-sided carved oak bakery crest finial along the rear top header
 * (z = CZ - 13, gy = 66..80) so the top display shelf remains completely open.
 */
function buildBakeryCrestFinial(g, pal, isLod1) {
  const headerZ = CZ - 13;
  const spanX = Math.round(frameHalfX(66));

  // Arched rear oak header rail bridging the left & right standards
  const headerPts = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const x = CX - spanX + t * spanX * 2;
    const archLift = Math.sin(t * Math.PI) * 5.2;
    headerPts.push([x, 66 + archLift, headerZ]);
  }
  strand(g, headerPts, pal.oakMid, 1.15, 1);

  // Forged-iron scroll flourishes flanking the central bakery crest (front & back complete)
  for (const sideX of [-1, 1]) {
    const scrollPts = [
      [CX + sideX * 7, 71, headerZ],
      [CX + sideX * 11, 73, headerZ],
      [CX + sideX * 14, 71.5, headerZ],
      [CX + sideX * 12.5, 69.5, headerZ],
    ];
    strand(g, scrollPts, pal.ironMid, 0.65, 'metal');
  }

  // Central carved oak bakery crest shield medallion (gy = 70..80, dx in [-6..6])
  for (let dy = 0; dy <= 10; dy += 1) {
    const y = 70 + dy;
    const halfW = dy <= 2 ? 4.5 + dy * 0.6 : dy <= 7 ? 6.0 - (dy - 2) * 0.35 : 4.2 - (dy - 7) * 1.15;
    for (let dx = -6; dx <= 6; dx += 1) {
      if (Math.abs(dx) > halfW) continue;
      const x = CX + dx;
      const isBorder = Math.abs(dx) >= halfW - 1.0 || dy === 0 || dy >= 9;

      for (let dz = -1; dz <= 1; dz += 1) {
        const z = headerZ + dz;
        // Double-sided inlaid burnished brass wheat-sheaf emblem on both front (+1) and back (-1) faces
        const isWheatStem = dz !== 0 && dx === 0 && dy >= 2 && dy <= 8;
        const isWheatGrain =
          !isLod1 &&
          dz !== 0 &&
          Math.abs(dx) === 2 &&
          (dy === 4 || dy === 6 || dy === 7);

        if (isWheatStem || isWheatGrain) {
          g.set(x, y, z, pal.brassBright(x, y, z), 'metal');
        } else {
          const cFn = isBorder ? pal.oakDark : pal.oakHighlight;
          g.set(x, y, z, cFn(x, y, z), 1);
        }
      }
    }
  }

  // Small turned brass finial orb crowning the peak of the bakery crest (gy = 80..81)
  g.ellipsoid(CX, 80.5, headerZ, 1.3, 1.1, 1.3, pal.brassBright, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    // Carved dark-oak side standards & bakery crest
    oakDark: paint('timber', 0x4f321c),
    oakMid: paint('timber', 0x6e4728),
    oakHighlight: paint('timber', 0x875933),

    // Honey beechwood slatted cooling shelves
    beechLight: paint('timber', 0xe6c18a),
    beechMid: paint('timber', 0xcfa063),
    beechDark: paint('timber', 0xa87a42),

    // Woven-linen shelf liners & tavern selvedge stripe
    linenCream: paint('silk', 0xede5d3),
    linenWeave: paint('silk', 0xded3bc),
    linenHem: paint('silk', 0xc9bca2),
    linenStripe: paint('silk', 0xa34334),

    // Forged-iron scroll brackets, foot shoes & brass tie-rods/crest inlay
    ironDark: paint('metal', 0x2a2e34),
    ironMid: paint('metal', 0x424852),
    ironHighlight: paint('metal', 0x626a75),
    brassMid: paint('metal', 0xc99a3e),
    brassBright: paint('metal', 0xf0d17a),
  };

  // 1. Twin arched oak A-frame side standards grounded at gy = 0, brass tie-rods & iron brackets
  buildSideStandardsAndHardware(g, pal, isLod1);

  // 2. Three open slatted beechwood cooling shelves with rear stop-bars & woven-linen liners
  buildSlattedShelves(g, pal, isLod1);

  // 3. Double-sided carved oak bakery crest finial along the top rear header
  buildBakeryCrestFinial(g, pal, isLod1);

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
