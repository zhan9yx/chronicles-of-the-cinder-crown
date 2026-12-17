/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/cul_p2_gilt_tiered_pastry_stand.js
 * Pack: pack_c11_music_arts_and_collectibles
 * Luxury collector's 3-tier gilt-brass and bone-china afternoon-tea pastry stand:
 * empty-ready open glazed porcelain tiers at 0.072m, 0.192m, and 0.306m, flat
 * grounded scalloped gilt-gold fluted pedestal base at gy = 0, turned central gilt
 * baluster spindle with embossed floral collars, three graduated ivory bone-china
 * scalloped platters with royal cobalt-blue and gold filigree rim borders, crowned
 * by an ornate open-work trefoil gilt carrying ring finial.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_col_gilt_tiered_pastry_stand';

export const spec = Object.freeze({
  id: entryId,
  name: '鎏金多层点心架',
  category: 'furnishing',
  subCategory: 'tabletop_stand',
  voxelSizeMeters: 0.006,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'pastry_stand',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_gilt_pastry_stand_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.48 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.24, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  displayPort(
    'tier_bottom',
    'sock_gilt_pastry_stand_front',
    [0.072, 0.072, 0],
    [0.09, 0.09, 0.09],
    ['pastry', 'cup', 'teacup', 'small_prop'],
    'surface'
  ),
  displayPort(
    'tier_mid',
    'sock_gilt_pastry_stand_front',
    [-0.06, 0.192, 0],
    [0.08, 0.09, 0.08],
    ['pastry', 'cup', 'teacup', 'small_prop'],
    'surface'
  ),
  displayPort(
    'tier_top',
    'sock_gilt_pastry_stand_front',
    [0.048, 0.306, 0],
    [0.06, 0.09, 0.06],
    ['pastry', 'curio', 'small_prop'],
    'surface'
  )
);

const VS = 0.006;
const GRID_W = 54;
const GRID_H = 68;
const GRID_D = 54;
const CX = 27;
const CZ = 27;

/**
 * Builds the flat grounded 12-lobe scalloped gilt-brass pedestal foot (gy = 0..10)
 * with fluted dome molding and embossed petal relief.
 */
function buildGiltPedestalBase(g, pal, isLod1) {
  const baseProfile = [
    [0, 13.4],
    [1, 13.1],
    [2, 11.8],
    [3, 10.6],
    [4, 9.2],
    [5, 7.6],
    [6, 5.8],
    [7, 4.4],
    [8, 3.4],
    [9, 3.0],
    [10, 4.6],
  ];

  for (const [y, rBase] of baseProfile) {
    const rCeil = Math.ceil(rBase) + 2;
    const scallopAmp = y <= 2 ? 0.85 : y <= 5 ? 0.55 : 0.2;

    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const lobe = Math.cos(theta * 12);
        const rOut = rBase + scallopAmp * lobe;
        if (r > rOut) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isFluteCrest = lobe > 0.35 && r >= rOut - 1.4;
        const isBeadedEdge = !isLod1 && y === 1 && r >= rOut - 1.0 && Math.cos(theta * 24) > 0.35;

        let cFn = pal.giltMid;
        if (y === 0) {
          cFn = pal.giltDeep;
        } else if (isBeadedEdge || isFluteCrest || y === 10) {
          cFn = pal.giltBright;
        } else if (y === 6 || y === 8) {
          cFn = pal.giltAntique;
        }
        g.set(x, y, z, cFn(x, y, z), 'metal');
      }
    }
  }
}

/**
 * Builds the turned central gilt-brass baluster spindle (gy = 11..54) with
 * embossed floral rosette collars cradling each porcelain tier.
 */
function buildCentralSpindle(g, pal, isLod1) {
  const spindleProfile = [
    [11, 2.2],
    [12, 4.4], // bottom tier upper floral collar
    [13, 3.0],
    [15, 1.8],
    [18, 2.1],
    [21, 3.3], // lower baluster urn swelling
    [23, 2.9],
    [26, 1.8],
    [29, 2.5],
    [30, 4.5], // mid tier lower floral collar
    [31, 2.1],
    [32, 4.1], // mid tier upper floral collar
    [33, 2.6],
    [35, 1.7],
    [38, 2.0],
    [41, 3.0], // upper baluster urn swelling
    [43, 2.5],
    [46, 1.6],
    [48, 2.4],
    [49, 4.0], // top tier lower floral collar
    [50, 1.9],
    [51, 3.6], // top tier upper floral collar
    [52, 2.6],
    [54, 1.7],
  ];

  lathe(g, CX, CZ, spindleProfile, pal.giltMid, 'metal');

  // Embossed floral petal highlights on the tier collars & baluster rings
  const collarRings = [
    { y: 12, r: 4.3 },
    { y: 21, r: 3.3 },
    { y: 30, r: 4.4 },
    { y: 32, r: 4.0 },
    { y: 41, r: 3.0 },
    { y: 49, r: 3.9 },
    { y: 51, r: 3.5 },
  ];
  for (const ring of collarRings) {
    const petals = isLod1 ? 6 : 12;
    for (let i = 0; i < petals; i += 1) {
      const ang = (i / petals) * Math.PI * 2;
      const px = Math.round(CX + Math.cos(ang) * ring.r);
      const pz = Math.round(CZ + Math.sin(ang) * ring.r);
      g.set(px, ring.y, pz, pal.giltBright(px, ring.y, pz), 'metal');
    }
  }
}

/**
 * Builds one graduated ivory bone-china scalloped platter with flat open floor
 * at floorY (matching the displayPort height), gently upturned scalloped rim,
 * royal cobalt-blue glazed border ribbon, and gilt-gold filigree edging.
 */
function buildPorcelainTier(g, pal, floorY, rPlate, lobes, isLod1) {
  const rCeil = Math.ceil(rPlate) + 2;

  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const r = Math.hypot(dx, dz);
      const theta = Math.atan2(dz, dx);
      const scallop = Math.cos(theta * lobes) * 0.9;
      const rEdge = rPlate + scallop;
      if (r > rEdge) continue;

      const x = CX + dx;
      const z = CZ + dz;

      // Solid underside support lip (floorY - 1) & flat open porcelain well (floorY)
      if (r <= rPlate - 2.6) {
        g.set(x, floorY - 1, z, pal.chinaWarm(x, floorY - 1, z), 'glazed_ceramic');
        // Subtle fine concentric gold hair-line ring around the inner well in LOD0
        const isInnerRing = !isLod1 && Math.abs(r - (rPlate - 4.4)) < 0.42;
        if (isInnerRing) {
          g.set(x, floorY, z, pal.giltBright(x, floorY, z), 'metal');
        } else {
          g.set(x, floorY, z, pal.chinaIvory(x, floorY, z), 'glazed_ceramic');
        }
        continue;
      }

      // Gently raised scalloped gallery rim (floorY .. floorY + 1)
      const inCobaltBand = r >= rEdge - 2.8 && r <= rEdge - 1.1;
      const isOuterGoldRim = r > rEdge - 1.1;
      const isFiligreeDot =
        !isLod1 &&
        inCobaltBand &&
        Math.abs(r - (rEdge - 1.95)) < 0.45 &&
        Math.cos(theta * lobes * 2) > 0.65;

      // Lower rim body at floorY
      g.set(
        x,
        floorY,
        z,
        (isOuterGoldRim ? pal.giltMid : pal.chinaWarm)(x, floorY, z),
        isOuterGoldRim ? 'metal' : 'glazed_ceramic'
      );

      // Upper rim crest at floorY + 1 with cobalt-blue & gold filigree border
      if (r >= rEdge - 3.0) {
        if (isOuterGoldRim) {
          g.set(x, floorY + 1, z, pal.giltBright(x, floorY + 1, z), 'metal');
        } else if (isFiligreeDot) {
          g.set(x, floorY + 1, z, pal.giltBright(x, floorY + 1, z), 'metal');
        } else if (inCobaltBand) {
          const cFn = Math.cos(theta * lobes) > 0 ? pal.cobaltBright : pal.cobaltDeep;
          g.set(x, floorY + 1, z, cFn(x, floorY + 1, z), 'glazed_ceramic');
        } else {
          g.set(x, floorY + 1, z, pal.chinaPeak(x, floorY + 1, z), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Builds the ornate open-work trefoil gilt-brass carrying ring finial crowning
 * the top spindle at gy = 54..66.
 */
function buildTrefoilFinial(g, pal, isLod1) {
  // Central open circular carrying ring (in X-Y plane, centered at gy = 59.5, r = 4.2)
  const ringCy = 59.5;
  const ringR = 4.2;
  const ringPts = [];
  for (let i = 0; i <= 24; i += 1) {
    const ang = (i / 24) * Math.PI * 2;
    ringPts.push([
      CX + Math.cos(ang) * ringR,
      ringCy + Math.sin(ang) * ringR,
      CZ,
    ]);
  }
  strand(g, ringPts, pal.giltBright, 0.85, 'metal');

  // Symmetrical trefoil side scroll ears flanking the carrying ring (-X and +X)
  for (const sideX of [-1, 1]) {
    const earPts = [
      [CX + sideX * 2.5, 55.0, CZ],
      [CX + sideX * 5.8, 56.5, CZ],
      [CX + sideX * 6.5, 59.5, CZ],
      [CX + sideX * 4.5, 61.2, CZ],
    ];
    strand(g, earPts, pal.giltMid, 0.65, 'metal');

    // Fine scroll bead tip (LOD0)
    if (!isLod1) {
      const bx = CX + sideX * 6;
      g.set(bx, 59, CZ, pal.giltBright(bx, 59, CZ), 'metal');
    }
  }

  // Crown pearl finial bud atop the carrying ring at gy = 64..66
  g.ellipsoid(CX, 65.0, CZ, 1.5, 1.6, 1.5, pal.giltBright, 'metal');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Burnished gilt-brass pedestal, spindle, collars & filigree
    giltBright: paint('metal', 0xf2d374),
    giltMid: paint('metal', 0xd4a843),
    giltAntique: paint('metal', 0xb38629),
    giltDeep: paint('metal', 0x876119),

    // Ivory bone-china porcelain & royal cobalt-blue border glaze
    chinaPeak: paint('glaze', 0xfffdf7),
    chinaIvory: paint('glaze', 0xf7f2e6),
    chinaWarm: paint('glaze', 0xe6decb),
    cobaltBright: paint('glaze', 0x2b5ab0),
    cobaltDeep: paint('glaze', 0x19397a),
  };

  // 1. Flat grounded scalloped gilt-brass pedestal foot at gy = 0..10
  buildGiltPedestalBase(g, pal, isLod1);

  // 2. Three graduated ivory bone-china scalloped platters with cobalt & gold filigree rims
  buildPorcelainTier(g, pal, 11, 23.2, 16, isLod1);
  buildPorcelainTier(g, pal, 31, 18.2, 14, isLod1);
  buildPorcelainTier(g, pal, 50, 13.2, 12, isLod1);

  // 3. Central turned gilt-brass baluster spindle & embossed floral collars
  buildCentralSpindle(g, pal, isLod1);

  // 4. Ornate open-work trefoil gilt carrying ring finial on top
  buildTrefoilFinial(g, pal, isLod1);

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
