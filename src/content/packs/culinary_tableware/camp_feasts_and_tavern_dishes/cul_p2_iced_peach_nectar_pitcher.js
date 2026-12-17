/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_iced_peach_nectar_pitcher.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Chilled iced peach nectar pitcher: tall-waisted 12-faceted carafe with silver-pewter
 * waist collar ring, flared pouring lip, and curved pewter ribbon handle resting on a
 * round pewter-trimmed woven coaster; rosy-amber peach nectar visible inside the upper
 * mouth with floating pale-cyan ice cubes, sliced blush-pink peach wedges, and a fresh
 * green mint sprig tucked at the lip (no baked cold mist voxels).
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_iced_peach_nectar_pitcher';

export const spec = Object.freeze({
  id: entryId,
  name: '冰镇蜜桃甘露壶',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.216 }),
  serving: Object.freeze({ portions: 4, style: 'beverage_pitcher' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bottle', 'teapot', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.198, 0.258, 0.174]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.198, 0.258, 0.174]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 40;
const GRID_H = 44;
const GRID_D = 36;
const CX = 19;
const CZ = 18;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Computes base outer radius of the tall-waisted carafe at height y (gy = 2..39).
 */
function carafeRadius(y) {
  if (y <= 3) return 9.6;
  if (y <= 6) return 9.6 + (y - 3) * 0.72;
  if (y <= 15) return 11.76 + Math.sin(((y - 6) / 9) * Math.PI * 0.65) * 1.15;
  if (y <= 26) {
    const t = (y - 15) / 11;
    return 12.7 - 4.3 * (0.5 - 0.5 * Math.cos(t * Math.PI));
  }
  if (y <= 32) return 8.4;
  if (y <= 39) {
    const t = (y - 32) / 7;
    return 8.4 + t * t * 2.35;
  }
  return 10.75;
}

/**
 * Builds the flat grounded round woven coaster with silver-pewter trim ring at gy = 0..1.
 */
function buildWovenCoaster(g, pal) {
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 14.5) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const theta = Math.atan2(dz, dx);

      if (r >= 13.4) {
        // Silver-pewter outer coaster trim band grounded at gy = 0..1
        g.set(x, 0, z, pal.pewterDark(x, 0, z), 'metal');
        g.set(x, 1, z, pal.pewterBright(x, 1, z), 'metal');
        continue;
      }

      // Concentric basket-woven rattan coaster face
      const ring = Math.floor(r / 1.8);
      const weave = Math.sin(theta * 16 + (ring % 2 === 0 ? 0.8 : -0.8));
      const cFn = weave > 0.25 ? pal.coasterLight : weave < -0.25 ? pal.coasterDark : pal.coasterMid;
      g.set(x, 0, z, pal.coasterDark(x, 0, z), 1);
      g.set(x, 1, z, cFn(x, 1, z), 1);
    }
  }
}

/**
 * Builds the tall-waisted 12-faceted carafe body, pewter foot ring, embossed
 * silver-pewter waist collar, flared pouring lip (-X), curved pewter ribbon handle (+X),
 * and subtle chilled condensation beads (LOD0 only).
 */
function buildFacetedCarafe(g, pal, isLod1) {
  // 1. Turned silver-pewter foot ring seated on the coaster (gy = 2..3)
  lathe(
    g,
    CX,
    CZ,
    [
      [2, 9.9],
      [3, 9.4],
    ],
    pal.pewterMid,
    'metal'
  );

  // 2. Tall-waisted 12-faceted carafe vessel (gy = 4..39)
  const facetCount = 12;
  for (let y = 4; y <= 39; y += 1) {
    const rBase = carafeRadius(y);
    const rCeil = Math.ceil(rBase) + 4;
    const isHollow = y >= 33;

    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);

        // 12-sided faceted modulation on the belly and neck
        const facetPhase = ((theta * facetCount) / (Math.PI * 2) + facetCount) % 1;
        const facetDist = Math.abs(facetPhase - 0.5) * 2; // 1 at facet rib, 0 at facet flat
        const facetStrength = y >= 5 && y <= 26 ? 0.42 : y >= 33 ? 0.18 : 0.12;
        let rOut = rBase + (facetDist - 0.5) * facetStrength * 2;

        // Flared pouring lip extension toward -X (theta near PI) for y = 34..40
        const lipAlign = Math.max(0, -Math.cos(theta));
        const lipNarrow = Math.pow(lipAlign, 6);
        const lipPull = y >= 34 ? ((y - 33) / 6) * 3.1 * lipNarrow : 0;
        rOut += lipPull;

        const wallThick = y >= 35 ? 1.55 : 1.9;
        const rIn = isHollow ? Math.max(0, rOut - wallThick) : 0;

        if (r > rOut || r < rIn) continue;

        const x = CX + dx;
        const z = CZ + dz;
        if (x < 1 || x >= GRID_W - 1 || z < 1 || z >= GRID_D - 1) continue;

        // Silver-pewter waist collar ring at gy = 27..30
        if (y >= 27 && y <= 30 && r >= rOut - 1.6) {
          const isFlange = y === 27 || y === 30;
          const collarFn = isFlange ? pal.pewterBright : pal.pewterMid;
          g.set(x, y, z, collarFn(x, y, z), 'metal');
          continue;
        }

        // Exterior vs. chilled nectar-tinted faceted glass shading
        let colorFn = pal.nectarGlassMid;
        if (y >= 38) {
          // Crisp frosted crystal rim lip
          colorFn = lipPull > 0.6 ? pal.glassHighlight : pal.glassFrost;
        } else if (y >= 35) {
          colorFn = facetDist > 0.82 ? pal.glassHighlight : pal.glassRim;
        } else if (facetDist > 0.84 && r >= rOut - 1.2) {
          // Vertical icy-white specular facet rib highlight
          colorFn = pal.glassHighlight;
        } else if (y <= 11) {
          // Deeper rosy-coral peach nectar pooling at the bottom
          colorFn = pal.nectarDeep;
        } else if (y <= 21) {
          colorFn = pal.nectarGlassMid;
        } else if (y <= 32) {
          colorFn = pal.nectarAmber;
        } else {
          colorFn = pal.glassRim;
        }

        g.set(x, y, z, colorFn(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // Extra raised crest of the pouring spout lip at gy = 40 on -X
  for (let dz = -2; dz <= 2; dz += 1) {
    const spoutX = CX - 13 + Math.abs(dz);
    g.set(spoutX, 40, CZ + dz, pal.glassHighlight(spoutX, 40, CZ + dz), 'glazed_ceramic');
  }

  // 3. Subtle chilled frosted condensation beads on the lower faceted belly (LOD0 only)
  if (!isLod1) {
    for (let y = 7; y <= 23; y += 2) {
      const rBase = carafeRadius(y);
      for (let i = 0; i < 12; i += 1) {
        const ang = (i / 12) * Math.PI * 2 + (y % 4) * 0.22;
        if (hash2D(i * 7, y * 11, 89) < 0.58) continue;
        const bx = Math.round(CX + Math.cos(ang) * (rBase + 0.55));
        const bz = Math.round(CZ + Math.sin(ang) * (rBase + 0.55));
        if (bx >= 1 && bx < GRID_W - 1 && bz >= 1 && bz < GRID_D - 1) {
          g.set(bx, y, bz, pal.frostBead(bx, y, bz), 1);
        }
      }
    }
  }

  // 4. Curved silver-pewter ribbon handle on the +X side (gy = 13..38)
  const handlePts = [
    [CX + 8.5, 35.5, CZ],
    [CX + 13.5, 37.0, CZ],
    [CX + 17.5, 34.5, CZ],
    [CX + 18.2, 28.0, CZ],
    [CX + 17.2, 21.0, CZ],
    [CX + 15.0, 15.5, CZ],
    [CX + 11.5, 13.5, CZ],
  ];
  // Ribbon width: twin side-by-side strands along Z for a flat hammered ribbon profile
  for (const dz of [-0.7, 0.7]) {
    const ribbon = handlePts.map(([hx, hy, hz]) => [hx, hy, hz + dz]);
    strand(g, ribbon, pal.pewterMid, 0.85, 'metal');
  }
  // Bright central ridge & sculpted thumb-rest curl at the top of the handle
  strand(g, handlePts.slice(0, 4), pal.pewterBright, 0.55, 'metal');
  strand(
    g,
    [
      [CX + 13.5, 37.5, CZ],
      [CX + 14.5, 39.2, CZ],
      [CX + 12.8, 39.6, CZ],
    ],
    pal.pewterBright,
    0.65,
    'metal'
  );
}

/**
 * Fills the open upper mouth with glossy rosy-amber peach nectar (gy = 33..36),
 * floating pale-cyan ice cubes, sliced blush-pink peach wedges, and a bright
 * green mint sprig tucked at the lip.
 */
function buildNectarAndGarnishes(g, pal, isLod1) {
  // 1. Rosy-amber peach nectar liquid fill inside the flared mouth (gy = 33..36)
  for (let y = 33; y <= 36; y += 1) {
    const rFill = carafeRadius(y) - 1.5;
    const rCeil = Math.ceil(rFill);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rFill) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const swirl = Math.sin(dx * 0.55 + dz * 0.45);
        let cFn = pal.nectarAmber;
        if (y === 36) {
          cFn = r >= rFill - 1.3 ? pal.nectarRosy : swirl > 0.35 ? pal.nectarHighlight : pal.nectarAmber;
        } else {
          cFn = pal.nectarDeep;
        }
        g.set(x, y, z, cFn(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // 2. Floating pale-cyan ice cubes bobbing at gy = 35..38
  const iceCubes = [
    { dx: -2.5, dz: -2.5, cy: 36.6, yaw: 0.35 },
    { dx: 3.0, dz: -1.5, cy: 36.4, yaw: -0.5 },
    { dx: -1.0, dz: 3.2, cy: 36.5, yaw: 0.75 },
    { dx: 3.5, dz: 2.8, cy: 36.2, yaw: 0.15 },
  ];
  for (const cube of iceCubes) {
    const cosA = Math.cos(cube.yaw);
    const sinA = Math.sin(cube.yaw);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const lx = dx * cosA + dz * sinA;
          const lz = -dx * sinA + dz * cosA;
          if (Math.abs(lx) > 1.75 || Math.abs(dy) > 1.5 || Math.abs(lz) > 1.75) continue;
          const x = Math.round(CX + cube.dx + dx);
          const y = Math.round(cube.cy + dy);
          const z = Math.round(CZ + cube.dz + dz);
          const isEdge = Math.abs(lx) > 1.1 || Math.abs(lz) > 1.1 || dy >= 1;
          const cFn = dy >= 1 ? pal.iceBright : isEdge ? pal.iceCyan : pal.iceDeep;
          g.set(x, y, z, cFn(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // 3. Sliced blush-pink peach wedges floating in the nectar (gy = 35..39)
  const peachWedges = [
    { dx: -4.2, dz: 1.5, cy: 36.6, yaw: 0.45 },
    { dx: 1.5, dz: -4.0, cy: 36.8, yaw: 1.9 },
    { dx: 1.2, dz: 0.6, cy: 37.1, yaw: -0.8 },
  ];
  for (const pw of peachWedges) {
    const cosA = Math.cos(pw.yaw);
    const sinA = Math.sin(pw.yaw);
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const lx = dx * cosA + dz * sinA;
          const lz = -dx * sinA + dz * cosA;
          // Crescent peach slice silhouette
          const rOuter = Math.hypot(lx / 3.4, (lz + 0.8) / 2.6);
          const rCut = Math.hypot(lx / 2.2, (lz - 1.3) / 1.9);
          if (rOuter > 1.0 || rCut < 0.95) continue;
          if (Math.abs(dy) > 1.25) continue;

          const x = Math.round(CX + pw.dx + dx);
          const y = Math.round(pw.cy + dy);
          const z = Math.round(CZ + pw.dz + dz);

          const isSkin = rOuter >= 0.78 && lz < 0.2;
          const cFn = isSkin
            ? pal.peachSkinBlush
            : dy >= 1
              ? pal.peachFleshBright
              : pal.peachFleshGold;
          g.set(x, y, z, cFn(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }

  // 4. Bright green mint sprig tucked at the front-left pouring lip (gy = 36..42)
  const stemBaseX = CX - 6;
  const stemBaseY = 36.5;
  const stemBaseZ = CZ + 6;
  strand(
    g,
    [
      [stemBaseX, stemBaseY, stemBaseZ],
      [stemBaseX - 1.5, 39.2, stemBaseZ + 1.5],
      [stemBaseX - 2.2, 41.2, stemBaseZ + 2.4],
    ],
    pal.mintDark,
    0,
    1
  );

  const leafDirs = [
    [-1.0, 0.3, 0.3],
    [0.2, 0.4, 1.0],
    [-0.7, 0.7, -0.7],
    [0.7, 0.6, 0.5],
  ];

  for (let li = 0; li < leafDirs.length; li += 1) {
    const [dxDir, dyDir, dzDir] = leafDirs[li];
    const originX = stemBaseX - 1.2;
    const originY = 39.0 + (li >= 2 ? 1.2 : 0);
    const originZ = stemBaseZ + 1.2;
    const perpX = -dzDir;
    const perpZ = dxDir;

    for (let u = 0; u <= 4; u += 1) {
      const halfW = u === 0 || u === 4 ? 0 : u === 2 ? 1.6 : 1.0;
      for (let v = -2; v <= 2; v += 1) {
        if (Math.abs(v) > halfW) continue;
        // Skip outermost leaf serration pixels in LOD1
        if (isLod1 && Math.abs(v) >= 1.5) continue;

        const lx = Math.round(originX + dxDir * u + perpX * v);
        const ly = Math.round(originY + dyDir * u + (Math.abs(v) > 0 ? 0.3 : 0));
        const lz = Math.round(originZ + dzDir * u + perpZ * v);
        if (lx < 1 || lx >= GRID_W - 1 || ly >= GRID_H - 1 || lz < 1 || lz >= GRID_D - 1) continue;

        const cFn = v === 0 ? pal.mintBright : Math.abs(v) > 1 ? pal.mintDark : pal.mintMid;
        g.set(lx, ly, lz, cFn(lx, ly, lz), 1);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Round woven coaster & silver-pewter trim
    coasterLight: paint('thatch', 0xdcc498),
    coasterMid: paint('thatch', 0xc2a372),
    coasterDark: paint('thatch', 0x99794c),
    pewterBright: paint('metal', 0xc4cdd6),
    pewterMid: paint('metal', 0x96a1ad),
    pewterDark: paint('metal', 0x67727d),

    // Faceted chilled carafe & rosy-amber peach nectar
    nectarDeep: paint('glaze', 0xd65e45),
    nectarRosy: paint('glaze', 0xe87458),
    nectarGlassMid: paint('glaze', 0xf09265),
    nectarAmber: paint('glaze', 0xf5ab6e),
    nectarHighlight: paint('glaze', 0xffc88a),
    glassRim: paint('glaze', 0xdcebf2),
    glassFrost: paint('glaze', 0xeaf4fa),
    glassHighlight: paint('glaze', 0xf7fbff),
    frostBead: paint('plaster', 0xf2f8fc),

    // Pale-cyan floating ice cubes
    iceDeep: paint('glaze', 0x89d0e3),
    iceCyan: paint('glaze', 0xbdebf7),
    iceBright: paint('glaze', 0xe8fbff),

    // Blush-pink sliced peach wedges
    peachSkinBlush: paint('glaze', 0xde4b5c),
    peachFleshGold: paint('glaze', 0xf5b76e),
    peachFleshBright: paint('glaze', 0xfcd59a),

    // Fresh bright green mint sprig
    mintDark: paint('silk', 0x226b30),
    mintMid: paint('silk', 0x3b9c46),
    mintBright: paint('silk', 0x6cd164),
  };

  // 1. Flat grounded pewter-trimmed woven coaster at gy = 0..1
  buildWovenCoaster(g, pal);

  // 2. Tall-waisted 12-faceted carafe with pewter collar, pouring lip & ribbon handle
  buildFacetedCarafe(g, pal, isLod1);

  // 3. Rosy-amber peach nectar, pale-cyan ice cubes, peach wedges & fresh mint sprig
  buildNectarAndGarnishes(g, pal, isLod1);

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
