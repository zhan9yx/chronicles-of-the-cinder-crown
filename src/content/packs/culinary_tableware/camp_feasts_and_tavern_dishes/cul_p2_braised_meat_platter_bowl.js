/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_braised_meat_platter_bowl.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Hearty tavern braised meat platter bowl: deep glazed stoneware wide bowl with flat
 * grounded foot ring, earthy ochre-brown glazed rim, twin loop ears, rich mahogany-red
 * braised gravy filled with chunky marbled braised beef/pork cubes, halved glazed carrots,
 * caramelized pearl onions, scored shiitake mushrooms, chopped scallion rings, and a
 * carved wooden ladle resting across the rim.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_braised_meat_platter_bowl';

export const spec = Object.freeze({
  id: entryId,
  name: '浓汁炖肉大盘碗',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.09 }),
  serving: Object.freeze({ portions: 4, style: 'shared_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bowl', 'roast_platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.34]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.34]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 58;
const GRID_H = 24;
const GRID_D = 58;
const CX = 29;
const CZ = 29;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Computes outer bowl radius at height y (gy = 1..16).
 */
function bowlOuterRadius(y) {
  if (y <= 1) return 16.4;
  if (y <= 3) return 16.4 + (y - 1) * 1.45;
  if (y <= 8) return 19.3 + (y - 3) * 0.72;
  if (y <= 13) return 22.9 + (y - 8) * 0.24;
  if (y <= 15) return 24.1 + (y - 13) * 0.25;
  return 24.8;
}

/**
 * Computes inner cavity radius at height y (gy = 3..16).
 */
function bowlInnerRadius(y) {
  if (y < 3) return 0;
  return Math.max(0, bowlOuterRadius(y) - (y >= 15 ? 2.1 : 2.5));
}

/**
 * Builds the deep tavern stoneware bowl with flat grounded foot ring at gy = 0,
 * wheel-thrown stoneware belly, earthy ochre-brown glazed rim with natural kiln
 * drips, and twin side loop ears.
 */
function buildStonewareBowl(g, pal, isLod1) {
  // 1. Strictly flat grounded unglazed stoneware foot ring at gy = 0 (bufMinY = 0)
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 12.2 && r <= 15.8) {
        g.set(CX + dx, 0, CZ + dz, pal.footClay(CX + dx, 0, CZ + dz), 'plaster');
      }
    }
  }

  // 2. Solid lower floor base (gy = 1..2) via lathe
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 16.4],
      [2, 17.85],
    ],
    pal.stoneBody,
    'glaze'
  );

  // 3. Hollowed deep bowl walls (gy = 3..16) with wheel-thrown ribbing and ochre rim glaze
  for (let y = 3; y <= 16; y += 1) {
    const rOut = bowlOuterRadius(y);
    const rIn = bowlInnerRadius(y);
    const rCeil = Math.ceil(rOut) + 1;

    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const theta = Math.atan2(dz, dx);

        // Kiln glaze drip boundary along the exterior shoulder
        const dripWave =
          Math.sin(theta * 7 + 0.6) * 1.15 +
          Math.sin(theta * 13 - 1.2) * 0.75 +
          Math.cos(theta * 19 + 0.3) * 0.4;
        const glazeLine = 12.2 - dripWave;

        let colorFn = pal.stoneBody;
        if (y === 16) {
          // Rolled ochre-brown rim lip with warm amber crest
          colorFn = r >= rOut - 1.15 ? pal.rimHighlight : pal.ochreRim;
        } else if (y === 15) {
          colorFn = r <= rIn + 1.0 ? pal.ochreGlazeDark : pal.ochreRim;
        } else if (r >= rOut - 1.25 && y >= glazeLine) {
          // Exterior ochre glaze shoulder and drip tongues
          colorFn = y <= glazeLine + 1.1 ? pal.ochreGlazeDark : pal.ochreRim;
        } else if (r <= rIn + 1.15) {
          // Interior dark glazed stoneware wall
          colorFn = y >= 13 ? pal.ochreGlazeDark : pal.stoneInner;
        } else if (!isLod1 && (y === 6 || y === 9 || y === 11) && r >= rOut - 1.1) {
          // Subtle wheel-thrown horizontal rib shading
          colorFn = pal.stoneRib;
        }

        g.set(x, y, z, colorFn(x, y, z), 'glaze');
      }
    }
  }

  // 4. Twin loop ears on -X and +X sides (gy = 10..15)
  for (const side of [-1, 1]) {
    const xAttach = CX + side * 23;
    const xOuter = CX + side * 27;

    // Upper and lower attachment lugs fused into the bowl wall
    g.ellipsoid(xAttach, 14, CZ, 1.8, 1.3, 3.6, pal.ochreRim, 'glaze');
    g.ellipsoid(xAttach, 10, CZ, 1.8, 1.3, 3.2, pal.stoneRib, 'glaze');

    // Arched loop handle curve
    const loopPts = [
      [xAttach, 14, CZ - 3],
      [xOuter, 14, CZ - 2],
      [xOuter + side * 0.6, 12.5, CZ],
      [xOuter, 11, CZ + 2],
      [xAttach, 10, CZ + 3],
    ];
    strand(g, loopPts, pal.ochreRim, 1.05, 'glaze');

    // Symmetrical return arch to form a sturdy wide tavern ear
    const loopPtsB = [
      [xAttach, 14, CZ + 3],
      [xOuter, 14, CZ + 2],
      [xOuter + side * 0.6, 12.5, CZ],
      [xOuter, 11, CZ - 2],
      [xAttach, 10, CZ - 3],
    ];
    strand(g, loopPtsB, pal.ochreGlazeDark, 0.95, 'glaze');

    // Carve clean thumb-loop aperture between bowl wall and outer ear bar
    const holeX = CX + side * 25;
    for (let y = 11; y <= 13; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.hypot(holeX - CX, dz) > bowlOuterRadius(y) + 0.3) {
          g.clear(holeX, y, CZ + dz);
        }
      }
    }
  }
}

/**
 * Fills the bowl basin with thick mahogany-red braised gravy up to gy = 14
 * with subtle swirling oil-sheen highlights and darker meniscus around the rim.
 */
function buildBraisedGravy(g, pal, isLod1) {
  for (let y = 3; y <= 14; y += 1) {
    const rFill = bowlInnerRadius(y) + 0.35;
    const rCeil = Math.ceil(rFill);

    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rFill) continue;

        const x = CX + dx;
        const z = CZ + dz;

        if (y < 13) {
          // Solid interior broth mass beneath the surface
          g.set(x, y, z, pal.gravyDeep(x, y, z), 'glaze');
          continue;
        }

        // Top gravy layers (gy = 13..14)
        const ripple = Math.sin(dx * 0.34 + dz * 0.27) * Math.cos(dz * 0.31 - dx * 0.19);
        if (y === 14 && r > rFill - 0.8 && ripple < 0.15) {
          continue;
        }

        let colorFn = pal.gravyRich;
        if (r >= rFill - 2.1) {
          // Darker reduced glaze ring clinging to the stoneware wall
          colorFn = pal.gravyDeep;
        } else if (!isLod1 && ripple > 0.56) {
          // Glossy rendered oil sheen droplets on the mahogany surface
          colorFn = pal.gravySheen;
        } else if (ripple < -0.45) {
          colorFn = pal.gravyDark;
        }

        g.set(x, y, z, colorFn(x, y, z), 'glaze');
      }
    }
  }
}

/**
 * Sculpts a chunky braised pork/beef cube with caramelized mahogany braise,
 * tender striated lean meat, and a marbled creamy-amber fat cap on top.
 */
function stampBraisedMeatCube(g, pal, cx, cy, cz, rx, ry, rz, yaw) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const padX = Math.ceil(Math.max(rx, rz)) + 2;
  const padY = Math.ceil(ry) + 1;

  for (let dy = -padY; dy <= padY; dy += 1) {
    for (let dz = -padX; dz <= padX; dz += 1) {
      for (let dx = -padX; dx <= padX; dx += 1) {
        // Rotate into local chunk space
        const lx = dx * cosA + dz * sinA;
        const lz = -dx * sinA + dz * cosA;

        // Softened super-ellipsoid cube silhouette
        const nx = Math.abs(lx) / rx;
        const ny = Math.abs(dy) / ry;
        const nz = Math.abs(lz) / rz;
        const dist = Math.pow(nx, 3.2) + Math.pow(ny, 3.2) + Math.pow(nz, 3.2);
        if (dist > 1.0) continue;

        const x = Math.round(cx + dx);
        const z = Math.round(cz + dz);
        const y = Math.round(cy + dy);
        if (y < 11 || y >= GRID_H - 1) continue;

        // Distinct layers: bottom/sides caramelized lean meat, upper marbled fat cap, dark glazed crust
        const topRatio = (dy + ry) / (2 * ry);
        const marbling = Math.sin(lx * 1.15 + lz * 0.85) * 0.5 + 0.5;
        let colorFn = pal.meatBraised;
        let mat = 'glaze';

        if (topRatio >= 0.78) {
          // Caramelized mahogany skin/glaze crown with fat highlights
          colorFn = marbling > 0.62 ? pal.meatFatAmber : pal.meatGlazeCrust;
        } else if (topRatio >= 0.54) {
          // Creamy marbled fat cap layer
          colorFn = marbling > 0.35 ? pal.meatFatCream : pal.meatFatAmber;
        } else if (nx > 0.78 || nz > 0.78) {
          // Seared dark edges
          colorFn = pal.meatChar;
          mat = 1;
        } else {
          // Tender braised lean muscle
          colorFn = marbling > 0.55 ? pal.meatBraised : pal.meatTender;
        }

        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }
}

/**
 * Sculpts an oblique-cut / halved glazed braised carrot chunk with bright roasted
 * exterior and golden inner core on the flat cut face.
 */
function stampGlazedCarrot(g, pal, cx, cy, cz, len, rad, yaw) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const span = Math.ceil(len + rad) + 1;

  for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy += 1) {
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const lx = dx * cosA + dz * sinA;
        const lz = -dx * sinA + dz * cosA;
        if (Math.abs(lx) > len) continue;

        // Halved cylinder cross-section resting flat or tilted upward
        const localR = rad * (1 - 0.14 * (lx / Math.max(1, len)));
        if (dy < -0.4) continue;
        const cross = Math.hypot(lz, dy * 1.15);
        if (cross > localR) continue;

        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);

        let colorFn = pal.carrotGlazed;
        if (cross < localR * 0.48 && Math.abs(lx) > len * 0.55) {
          // Exposed golden carrot core at the oblique cut end
          colorFn = pal.carrotCore;
        } else if (dy >= localR * 0.58) {
          colorFn = pal.carrotBright;
        } else if (dy <= 0.3) {
          colorFn = pal.carrotDeep;
        }

        g.set(x, y, z, colorFn(x, y, z), 'glaze');
      }
    }
  }
}

/**
 * Sculpts a glossy caramelized pearl onion with seared amber crown.
 */
function stampPearlOnion(g, pal, cx, cy, cz, rx, ry) {
  const rMax = Math.ceil(rx) + 1;
  const hMax = Math.ceil(ry) + 1;

  for (let dy = -hMax; dy <= hMax; dy += 1) {
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const d = (dx * dx + dz * dz) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d > 1.0) continue;

        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);

        const rPlan = Math.hypot(dx, dz);
        let colorFn = pal.onionCream;
        if (dy >= ry * 0.55 && rPlan < rx * 0.55) {
          colorFn = pal.onionCaramel;
        } else if (dy < 0) {
          colorFn = pal.onionGlaze;
        } else if (rPlan > rx * 0.72) {
          colorFn = pal.onionSkin;
        }

        g.set(x, y, z, colorFn(x, y, z), 'glaze');
      }
    }
  }
}

/**
 * Sculpts a braised shiitake mushroom cap with pale underside gills and
 * optional decorative cross-scored star cut on the cap crown (LOD0).
 */
function stampShiitakeCap(g, pal, cx, cy, cz, rad, height, isLod1) {
  const rMax = Math.ceil(rad) + 1;
  const hMax = Math.ceil(height) + 1;

  for (let dy = -1; dy <= hMax; dy += 1) {
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rad) continue;

        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);

        if (dy < 0) {
          // Pale gill underside slightly above gravy
          if (r <= rad * 0.82) {
            g.set(x, y, z, pal.mushroomGill(x, y, z), 'plaster');
          }
          continue;
        }

        const domeH = height * Math.sqrt(Math.max(0, 1 - (r / rad) * (r / rad)));
        if (dy > domeH + 0.15) continue;

        const isScore =
          !isLod1 &&
          dy >= domeH - 0.9 &&
          r <= rad * 0.65 &&
          (Math.abs(dx) <= 0.45 || Math.abs(dz) <= 0.45);

        const colorFn = isScore
          ? pal.mushroomScore
          : r > rad * 0.78
            ? pal.mushroomRim
            : pal.mushroomCap;
        g.set(x, y, z, colorFn(x, y, z), isScore ? 1 : 'glaze');
      }
    }
  }
}

/**
 * Populates the braised stew with chunky marbled meat cubes, halved glazed carrots,
 * pearl onions, shiitake mushrooms, and chopped scallion rings.
 */
function buildStewContents(g, pal, isLod1) {
  // 1. Chunky glazed braised beef/pork cubes with marbled fat caps
  const meatCubes = [
    { dx: -6, dz: -6, cy: 14.8, rx: 3.8, ry: 2.3, rz: 3.4, yaw: 0.35 },
    { dx: 4, dz: -8, cy: 14.6, rx: 3.6, ry: 2.2, rz: 3.5, yaw: -0.45 },
    { dx: 11, dz: -1, cy: 14.5, rx: 3.5, ry: 2.1, rz: 3.2, yaw: 0.2 },
    { dx: 1, dz: 1, cy: 15.2, rx: 4.0, ry: 2.5, rz: 3.6, yaw: 0.65 },
    { dx: -11, dz: 2, cy: 14.5, rx: 3.6, ry: 2.2, rz: 3.3, yaw: -0.3 },
    { dx: -2, dz: 10, cy: 14.7, rx: 3.8, ry: 2.2, rz: 3.4, yaw: 0.5 },
    { dx: 9, dz: 8, cy: 14.4, rx: 3.4, ry: 2.0, rz: 3.1, yaw: -0.6 },
    { dx: -12, dz: -9, cy: 14.3, rx: 3.2, ry: 2.0, rz: 3.0, yaw: 0.8 },
  ];

  for (const m of meatCubes) {
    stampBraisedMeatCube(g, pal, CX + m.dx, m.cy, CZ + m.dz, m.rx, m.ry, m.rz, m.yaw);
  }

  // 2. Halved glazed carrots nestled between the meat cubes
  const carrots = [
    { dx: -1, dz: -13, cy: 14.1, len: 2.7, rad: 1.9, yaw: 0.4 },
    { dx: 13, dz: -8, cy: 14.0, len: 2.5, rad: 1.8, yaw: -0.7 },
    { dx: 7, dz: 3, cy: 14.3, len: 2.6, rad: 1.85, yaw: 1.1 },
    { dx: -7, dz: 6, cy: 14.2, len: 2.5, rad: 1.8, yaw: -0.5 },
    { dx: 4, dz: 14, cy: 14.0, len: 2.6, rad: 1.8, yaw: 0.25 },
    { dx: -15, dz: -3, cy: 14.0, len: 2.4, rad: 1.75, yaw: 1.35 },
  ];

  for (const c of carrots) {
    stampGlazedCarrot(g, pal, CX + c.dx, c.cy, CZ + c.dz, c.len, c.rad, c.yaw);
  }

  // 3. Caramelized pearl onions
  const onions = [
    { dx: 8, dz: -13, cy: 14.4, rx: 2.0, ry: 1.8 },
    { dx: -5, dz: 0, cy: 14.7, rx: 2.1, ry: 1.9 },
    { dx: 15, dz: 4, cy: 14.2, rx: 1.9, ry: 1.7 },
    { dx: -10, dz: 11, cy: 14.2, rx: 2.0, ry: 1.8 },
    { dx: 2, dz: -4, cy: 14.8, rx: 1.9, ry: 1.7 },
    { dx: -14, dz: 7, cy: 14.1, rx: 1.8, ry: 1.6 },
  ];

  for (const o of onions) {
    stampPearlOnion(g, pal, CX + o.dx, o.cy, CZ + o.dz, o.rx, o.ry);
  }

  // 4. Braised shiitake mushrooms with scored caps
  const mushrooms = [
    { dx: 11, dz: -11, cy: 14.2, rad: 2.8, h: 2.0 },
    { dx: -15, dz: -10, cy: 14.1, rad: 2.6, h: 1.9 },
    { dx: 14, dz: 10, cy: 14.1, rad: 2.7, h: 1.9 },
    { dx: -6, dz: -13, cy: 14.2, rad: 2.5, h: 1.8 },
    { dx: 4, dz: 8, cy: 14.4, rad: 2.8, h: 2.0 },
  ];

  for (const sh of mushrooms) {
    stampShiitakeCap(g, pal, CX + sh.dx, sh.cy, CZ + sh.dz, sh.rad, sh.h, isLod1);
  }

  // 5. Chopped scallion rings scattered over gravy and braised meat
  // Skip tiny scallion flecks in LOD1 so LOD1 vertex count is cleanly below LOD0
  if (!isLod1) {
    const scallionSpots = [
      [-3, -5],
      [2, -1],
      [6, -5],
      [-8, 3],
      [0, 6],
      [8, 6],
      [-4, 12],
      [11, 2],
      [-11, -6],
      [5, -11],
      [-1, -10],
      [12, -5],
      [-13, 4],
      [3, 11],
      [-7, -1],
      [7, -2],
    ];

    for (let i = 0; i < scallionSpots.length; i += 1) {
      const [sdx, sdz] = scallionSpots[i];
      const sx = CX + sdx;
      const sz = CZ + sdz;

      // Find top occupied surface at this spot
      let topY = 14;
      for (let y = 18; y >= 13; y -= 1) {
        if (g.isSolid(sx, y, sz)) {
          topY = y;
          break;
        }
      }

      const ringY = Math.min(GRID_H - 2, topY + 1);
      const useBright = hash2D(sx, sz, 71) > 0.45;
      const greenFn = useBright ? pal.scallionBright : pal.scallionDeep;

      // Small chopped scallion ring / crescent
      g.set(sx, ringY, sz, pal.scallionWhite(sx, ringY, sz), 'foliage');
      g.set(sx + 1, ringY, sz, greenFn(sx + 1, ringY, sz), 'foliage');
      g.set(sx, ringY, sz + 1, greenFn(sx, ringY, sz + 1), 'foliage');
      if (i % 2 === 0) {
        g.set(sx - 1, ringY, sz + 1, pal.scallionMid(sx - 1, ringY, sz + 1), 'foliage');
      }
    }
  }
}

/**
 * Sculpts a carved tavern wooden ladle dipping into the stew on the front-left
 * and resting its curved tapered handle across the back-right rim.
 */
function buildWoodenLadle(g, pal, isLod1) {
  // Ladle scoop center inside the stew basin
  const scX = CX - 6;
  const scY = 14.5;
  const scZ = CZ + 7;

  // Outer carved wooden scoop bowl (hemisphere)
  for (let dy = -3; dy <= 1; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const r = Math.hypot(dx, dz);
        const shellDist = Math.hypot(dx / 3.9, (dy + 0.4) / 3.1, dz / 3.9);
        if (shellDist > 1.0) continue;

        const x = Math.round(scX + dx);
        const y = Math.round(scY + dy);
        const z = Math.round(scZ + dz);

        if (dy >= 0 && r < 2.6) {
          // Little glossy pool of mahogany gravy held inside the ladle scoop
          if (dy === 0) {
            g.set(x, y, z, pal.gravyRich(x, y, z), 'glaze');
          } else {
            g.clear(x, y, z);
          }
          continue;
        }

        const isLip = dy >= 0 && r >= 2.6;
        g.set(x, y, z, (isLip ? pal.woodHighlight : pal.woodDark)(x, y, z), 'timber');
      }
    }
  }

  // Curved ladle neck rising out of the stew and resting squarely on the rim at (+17, 17, -17)
  const handlePts = [
    [scX + 2.5, scY + 0.5, scZ - 2.5],
    [CX - 1, 16.0, CZ + 2],
    [CX + 5, 16.6, CZ - 4],
    [CX + 12, 17.2, CZ - 11],
    [CX + 17, 17.8, CZ - 17],
    [CX + 21, 19.6, CZ - 21],
    [CX + 24, 21.4, CZ - 24],
  ];

  // Main shaft
  strand(g, handlePts, pal.woodMid, 0.95, 'timber');

  // Subtle carved wooden ridge along the top of the handle
  const ridgePts = handlePts.slice(1).map(([px, py, pz]) => [px, py + 0.8, pz]);
  strand(g, ridgePts, pal.woodHighlight, 0.55, 'timber');

  // Flared rounded pommel at the hanging end of the handle
  const tipX = CX + 24;
  const tipY = 21.6;
  const tipZ = CZ - 24;
  g.ellipsoid(tipX, tipY, tipZ, 1.8, 1.1, 1.8, pal.woodDark, 'timber');

  // Small carved hanging hole dimple in LOD0
  if (!isLod1) {
    g.set(tipX, Math.round(tipY + 0.6), tipZ, pal.woodCrevice(tipX, Math.round(tipY + 0.6), tipZ), 'timber');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    // Tavern stoneware & earthy ochre-brown rim glaze
    footClay: paint('ashlar', 0x7d6552),
    stoneBody: paint('glaze', 0x5c4637),
    stoneRib: paint('glaze', 0x473529),
    stoneInner: paint('glaze', 0x3f2d23),
    ochreRim: paint('glaze', 0xa66b32),
    ochreGlazeDark: paint('glaze', 0x7a4920),
    rimHighlight: paint('glaze', 0xc48746),

    // Mahogany-red braised gravy
    gravyRich: paint('glaze', 0x6b2014),
    gravyDeep: paint('glaze', 0x47130b),
    gravyDark: paint('glaze', 0x54180e),
    gravySheen: paint('glaze', 0x9c4221),

    // Chunky braised beef/pork cubes with marbled fat caps
    meatBraised: paint('glaze', 0x78321b),
    meatTender: paint('glaze', 0x8f4326),
    meatGlazeCrust: paint('glaze', 0x4f1c0e),
    meatChar: paint('ashlar', 0x36140b),
    meatFatCream: paint('silk', 0xdec094),
    meatFatAmber: paint('glaze', 0xc49258),

    // Glazed halved carrots
    carrotGlazed: paint('glaze', 0xd6641e),
    carrotBright: paint('glaze', 0xeb8434),
    carrotDeep: paint('glaze', 0xa64412),
    carrotCore: paint('plaster', 0xf2b15c),

    // Caramelized pearl onions
    onionCream: paint('glaze', 0xdecca8),
    onionSkin: paint('glaze', 0xc7aa7d),
    onionGlaze: paint('glaze', 0xb38a56),
    onionCaramel: paint('glaze', 0x8f592c),

    // Braised shiitake mushrooms
    mushroomCap: paint('glaze', 0x422b1f),
    mushroomRim: paint('glaze', 0x5c3e2d),
    mushroomGill: paint('plaster', 0xcbb394),
    mushroomScore: paint('plaster', 0xd9c2a3),

    // Chopped scallion rings
    scallionDeep: paint('silk', 0x2c6e2c),
    scallionMid: paint('silk', 0x43913b),
    scallionBright: paint('silk', 0x64ba4e),
    scallionWhite: paint('plaster', 0xdce8c8),

    // Carved wooden ladle
    woodDark: paint('timber', 0x5e3b1f),
    woodMid: paint('timber', 0x80532e),
    woodHighlight: paint('timber', 0x9e6c3f),
    woodCrevice: paint('ashlar', 0x3b2210),
  };

  // 1. Deep tavern stoneware bowl with flat grounded foot ring, ochre rim, and twin loop ears
  buildStonewareBowl(g, pal, isLod1);

  // 2. Rich mahogany-red braised gravy surface
  buildBraisedGravy(g, pal, isLod1);

  // 3. Chunky braised meat cubes, halved carrots, pearl onions, shiitake mushrooms, and scallions
  buildStewContents(g, pal, isLod1);

  // 4. Carved wooden ladle dipping into the stew and resting across the rim
  buildWoodenLadle(g, pal, isLod1);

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
