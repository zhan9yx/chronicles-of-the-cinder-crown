/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_black_pepper_thick_steak.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Sizzling tavern black pepper thick-cut ribeye steak: grounded carved oak steak board
 * with recessed twin-handled cast-iron sizzle tray, thick seared ribeye with cross-hatched
 * grill marks and caramelized fat cap, glossy black-peppercorn reduction sauce with cracked
 * peppercorns, melting herb compound butter pat, blistered vine cherry tomatoes, roasted
 * garlic cloves, charred asparagus spears, and golden roasted baby potatoes.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_black_pepper_thick_steak';

export const spec = Object.freeze({
  id: entryId,
  name: '黑椒厚切牛排',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.054 }),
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
        sizeM: Object.freeze([0.34, 0.09, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.09, 0.26]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 58;
const GRID_H = 18;
const GRID_D = 44;
const CX = 29;
const CZ = 22;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Signed superellipse distance metric (<= 1 inside).
 */
function superEllipse(dx, dz, rx, rz, p = 3.2) {
  return Math.pow(Math.abs(dx / rx), p) + Math.pow(Math.abs(dz / rz), p);
}

/**
 * Builds the flat grounded carved oak steak board (gy = 0..2, bufMinY = 0)
 * with chamfered rim, carved perimeter groove, side grip ears, and a recessed
 * well that cradles the cast-iron sizzle tray.
 */
function buildOakBoard(g, pal) {
  for (let y = 0; y <= 2; y += 1) {
    const rx = y === 2 ? 25.4 : 26.2;
    const rz = y === 2 ? 18.4 : 19.2;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const d = superEllipse(dx, dz, rx, rz, 3.6);
        if (d > 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Recessed center pocket at gy = 2 for the cast-iron sizzle tray
        if (y === 2 && superEllipse(dx, dz, 20.6, 13.8, 2.8) <= 1.0) {
          continue;
        }

        const isOuterBevel = d > 0.87;
        const isJuiceGroove = y === 2 && d > 0.74 && d < 0.83;
        let col = pal.oakMid(x, y, z);
        if (y === 0) {
          col = pal.oakDark(x, y, z);
        } else if (isJuiceGroove) {
          col = pal.oakGroove(x, y, z);
        } else if (isOuterBevel) {
          col = pal.oakEdge(x, y, z);
        }
        g.set(x, y, z, col);
      }
    }
  }

  // Carved wooden side grip ears on left and right ends (gy = 0..1)
  for (const side of [-1, 1]) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = 26; dx <= 27; dx += 1) {
        if (dx === 27 && Math.abs(dz) > 3) continue;
        const x = CX + side * dx;
        const z = CZ + dz;
        g.set(x, 0, z, pal.oakDark(x, 0, z));
        g.set(x, 1, z, pal.oakEdge(x, 1, z));
      }
    }
  }
}

/**
 * Builds the recessed heavy cast-iron sizzle tray seated inside the oak board
 * pocket with raised flared rim walls and twin side loop handles.
 */
function buildCastIronTray(g, pal) {
  // Solid cast-iron base plate seated in the oak recess (gy = 2..3)
  for (let y = 2; y <= 3; y += 1) {
    const rx = y === 2 ? 19.8 : 20.4;
    const rz = y === 2 ? 13.0 : 13.5;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const d = superEllipse(dx, dz, rx, rz, 2.8);
        if (d > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isSearedFloor = y === 3 && d < 0.76;
        const col = isSearedFloor ? pal.ironFloor(x, y, z) : pal.ironBody(x, y, z);
        g.set(x, y, z, col, 'iron');
      }
    }
  }

  // Raised flared cast-iron sizzle rim walls (gy = 4..5)
  for (let y = 4; y <= 5; y += 1) {
    const rOutX = y === 4 ? 21.0 : 21.5;
    const rOutZ = y === 4 ? 14.0 : 14.4;
    const rInX = y === 4 ? 19.3 : 19.9;
    const rInZ = y === 4 ? 12.3 : 12.9;

    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -23; dx <= 23; dx += 1) {
        const dOut = superEllipse(dx, dz, rOutX, rOutZ, 2.8);
        const dIn = superEllipse(dx, dz, rInX, rInZ, 2.8);
        if (dOut <= 1.0 && dIn >= 1.0) {
          const x = CX + dx;
          const z = CZ + dz;
          const col = y === 5 ? pal.ironRim(x, y, z) : pal.ironBody(x, y, z);
          g.set(x, y, z, col, 'iron');
        }
      }
    }
  }

  // Twin cast-iron ear handles at left and right ends (gy = 4..5)
  for (const side of [-1, 1]) {
    const xBase = CX + side * 21;
    const xOuter = CX + side * 24;
    strand(
      g,
      [
        [xBase, 5, CZ - 4],
        [xOuter, 5, CZ - 3],
        [xOuter, 5, CZ + 3],
        [xBase, 5, CZ + 4],
      ],
      pal.ironRim,
      0,
      'iron'
    );
    strand(
      g,
      [
        [xBase, 4, CZ - 4],
        [xOuter, 4, CZ - 3],
        [xOuter, 4, CZ + 3],
        [xBase, 4, CZ + 4],
      ],
      pal.ironBody,
      0,
      'iron'
    );
  }
}

/**
 * Computes the organic ribeye silhouette field value (<= 1 inside).
 * Returns { inside, dist, u, v, isFatCap }.
 */
function sampleRibeyeShape(x, z) {
  const sx = CX - 5.2;
  const sz = CZ - 1.2;
  const dx = x - sx;
  const dz = z - sz;
  // Slight hand-plated rotation (-0.17 rad)
  const cosA = 0.9856;
  const sinA = -0.1692;
  const u = dx * cosA - dz * sinA;
  const v = dx * sinA + dz * cosA;

  // Ribeye contour: broad upper spinalis cap on -v/+u, tapered tail on -u/+v
  const theta = Math.atan2(v, u);
  const rx = 11.4 + 1.15 * Math.cos(theta - 0.5) + 0.65 * Math.cos(2 * theta + 0.4);
  const rz = 7.6 + 0.95 * Math.sin(theta + 0.35) + 0.5 * Math.cos(3 * theta - 0.6);
  const dist = Math.hypot(u / rx, v / rz);

  // Rendered golden-brown fat cap wraps the back-left edge (v < -3.2)
  const isFatCap = dist > 0.78 && dist <= 1.0 && v < -2.4 && u > -7.5 && u < 7.8;
  return { inside: dist <= 1.0, dist, u, v, isFatCap };
}

/**
 * Sculpts the thick-cut seared ribeye steak with Maillard crust, rendered fat cap,
 * and crisp cross-hatched dark grill marks across the top surface.
 */
function buildRibeyeSteak(g, pal) {
  const topHeights = new Map();

  for (let z = CZ - 12; z <= CZ + 11; z += 1) {
    for (let x = CX - 19; x <= CX + 9; x += 1) {
      const s = sampleRibeyeShape(x, z);
      if (!s.inside) continue;

      // Thick 5-6 voxel cut (gy = 4..9, subtle central crown reaching gy = 10)
      const dome = Math.max(0, 1.0 - s.dist * s.dist);
      const wave = 0.35 * Math.sin(s.u * 0.42 + s.v * 0.25);
      const topY = Math.round(7.8 + 2.05 * Math.sqrt(dome) + wave);
      const clampedTop = Math.max(7, Math.min(10, topY));
      topHeights.set(`${x},${z}`, clampedTop);

      for (let y = 4; y <= clampedTop; y += 1) {
        const isTop = y === clampedTop;
        const isSideEdge = s.dist > 0.84;

        let col = pal.steakMid(x, y, z);

        if (s.isFatCap) {
          if (isTop && y >= 8) {
            col = pal.fatCaramel(x, y, z);
          } else {
            col = pal.fatRendered(x, y, z);
          }
        } else if (isTop) {
          // Cross-hatched diamond grill marks along two diagonal directions
          const diagA = Math.abs((((s.u * 0.78 + s.v * 0.62) % 4.4) + 4.4) % 4.4 - 2.2);
          const diagB = Math.abs((((s.u * 0.62 - s.v * 0.78) % 4.4) + 4.4) % 4.4 - 2.2);
          const isGrillChar = diagA < 0.48 || diagB < 0.48;
          const isCharRim = !isGrillChar && (diagA < 0.78 || diagB < 0.78);

          if (isGrillChar) {
            col = pal.grillChar(x, y, z);
          } else if (isCharRim) {
            col = pal.steakDark(x, y, z);
          } else if (dome > 0.45) {
            col = pal.steakSear(x, y, z);
          } else {
            col = pal.steakMid(x, y, z);
          }
        } else if (isSideEdge) {
          // Deeply seared side crust with subtle juicy medium-rare band at mid-height
          if (y === 6 && hash2D(x, z, 19) > 0.62) {
            col = pal.steakJuicy(x, y, z);
          } else {
            col = y <= 5 ? pal.steakDark(x, y, z) : pal.steakMid(x, y, z);
          }
        }

        g.set(x, y, z, col, 'plaster');
      }
    }
  }

  return topHeights;
}

/**
 * Pours glossy dark brown black-peppercorn reduction sauce over the right-front
 * shoulder of the steak, cascading down into a glistening pool on the sizzle tray,
 * and scatters cracked peppercorns in LOD0.
 */
function buildBlackPepperSauce(g, pal, topHeights, isLod1) {
  // 1. Glossy sauce blanket and drizzle across the right-front shoulder of the steak
  for (const [key, topY] of topHeights.entries()) {
    const [xStr, zStr] = key.split(',');
    const x = Number(xStr);
    const z = Number(zStr);
    const s = sampleRibeyeShape(x, z);

    // Organic sauce pour covering the right-front quadrant of the steak
    const pourDist = Math.hypot((s.u - 4.2) / 6.2, (s.v - 1.6) / 4.8);
    const ripple = 0.16 * Math.sin(s.u * 0.9 - s.v * 0.7);
    const inPour = pourDist + ripple < 1.0;

    // Narrow glossy ribbon curving toward the center-back
    const ribbonDist = Math.abs(s.v - 0.35 * Math.sin(s.u * 0.45) - 0.8);
    const inRibbon = s.u > -1.5 && s.u < 9.5 && ribbonDist < 1.05;

    if (inPour || inRibbon) {
      const sheen = hash2D(x, z, 31) > 0.78;
      const col = sheen ? pal.sauceSheen(x, topY, z) : pal.sauceDark(x, topY, z);
      g.set(x, topY, z, col, 'glaze');

      // Cascade sauce down the front-right steak wall when near edge
      if (s.dist > 0.82 && s.u > 1.0) {
        for (let y = 4; y < topY; y += 1) {
          g.set(x, y, z, pal.sauceDeep(x, y, z), 'glaze');
        }
      }
    }
  }

  // 2. Glistening sauce pool on the cast-iron floor at gy = 4 beside the steak
  for (let dz = -4; dz <= 10; dz += 1) {
    for (let dx = -6; dx <= 12; dx += 1) {
      const x = CX + dx;
      const z = CZ + dz;
      const d1 = Math.hypot((dx - 2.6) / 6.8, (dz - 3.2) / 4.6);
      const d2 = Math.hypot((dx - 6.2) / 4.2, (dz - 0.5) / 3.2);
      const wobble = 0.12 * Math.sin(dx * 0.7 + dz * 0.8);
      if (Math.min(d1, d2) + wobble > 1.0) continue;

      // Stay inside the cast-iron tray well and do not overwrite steak body
      if (superEllipse(dx, dz, 18.8, 11.8, 2.8) > 1.0) continue;
      if (topHeights.has(`${x},${z}`)) continue;

      const isRim = Math.min(d1, d2) > 0.76;
      const isHighlight = !isRim && hash2D(x, z, 53) > 0.8;
      let col = pal.sauceDark(x, 4, z);
      if (isRim) col = pal.sauceDeep(x, 4, z);
      else if (isHighlight) col = pal.sauceSheen(x, 4, z);
      g.set(x, 4, z, col, 'glaze');
    }
  }

  // 3. Cracked black peppercorns scattered over sauce & seared steak (LOD0 only)
  if (!isLod1) {
    const pepperCoords = [
      [CX - 8, CZ - 3],
      [CX - 6, CZ + 2],
      [CX - 3, CZ - 4],
      [CX - 2, CZ + 1],
      [CX - 1, CZ + 4],
      [CX + 0, CZ - 1],
      [CX + 1, CZ + 2],
      [CX + 2, CZ - 2],
      [CX + 3, CZ + 0],
      [CX + 3, CZ + 4],
      [CX + 4, CZ + 2],
      [CX + 5, CZ + 5],
      [CX + 6, CZ + 1],
      [CX + 7, CZ + 3],
      [CX + 1, CZ + 6],
      [CX - 4, CZ + 5],
      [CX - 9, CZ + 1],
      [CX - 1, CZ - 6],
    ];
    for (let i = 0; i < pepperCoords.length; i += 1) {
      const [px, pz] = pepperCoords[i];
      const topY = topHeights.get(`${px},${pz}`);
      const py = topY !== undefined ? topY + 1 : 5;
      if (py >= GRID_H - 1) continue;
      const col = i % 3 === 0 ? pal.pepperCore(px, py, pz) : pal.pepperBlack(px, py, pz);
      g.set(px, py, pz, col, 'plaster');
    }
  }
}

/**
 * Sculpts a melting pat of herb compound butter perched atop the seared ribeye
 * with a glossy melted golden skirt and micro herb flecks (LOD0 only).
 */
function buildCompoundButter(g, pal, isLod1) {
  const bx = CX - 6;
  const bz = CZ - 1;

  // Glossy melted butter skirt spreading onto the warm steak crust at gy = 10
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx / 3.8, dz / 3.2);
      const lobe = 0.18 * Math.sin(Math.atan2(dz, dx) * 3 + 0.7);
      if (r + lobe <= 1.0) {
        const x = bx + dx;
        const z = bz + dz;
        g.set(x, 10, z, pal.butterMelted(x, 10, z), 'glaze');
      }
    }
  }

  // Softly lathed compound butter disc pat (gy = 10..12)
  lathe(
    g,
    bx,
    bz,
    [
      [10, 2.7],
      [11, 2.5],
      [12, 1.8],
    ],
    pal.butterPat,
    'glaze'
  );

  // Subtle warm top highlight on butter crown
  g.ellipsoid(bx, 12.1, bz, 1.3, 0.5, 1.3, pal.butterHighlight, 'glaze');

  // Micro chive and parsley herb flecks embedded in compound butter (LOD0 only)
  if (!isLod1) {
    const herbSpots = [
      [bx - 1, 12, bz],
      [bx + 1, 12, bz - 1],
      [bx, 12, bz + 1],
      [bx + 2, 11, bz + 1],
      [bx - 2, 11, bz - 1],
      [bx + 3, 10, bz],
      [bx - 1, 10, bz + 3],
    ];
    for (let i = 0; i < herbSpots.length; i += 1) {
      const [hx, hy, hz] = herbSpots[i];
      g.set(hx, hy, hz, i % 2 === 0 ? pal.herbBright(hx, hy, hz) : pal.herbDark(hx, hy, hz), 'foliage');
    }
  }
}

/**
 * Builds a cluster of glossy blistered vine cherry tomatoes in the back-right
 * quadrant of the sizzle tray, linked by an arching green vine stem.
 */
function buildBlisteredTomatoes(g, pal, isLod1) {
  const tomatoes = [
    { x: CX + 7, y: 6, z: CZ - 7, rx: 2.3, ry: 2.1, rz: 2.3 },
    { x: CX + 12, y: 6, z: CZ - 8, rx: 2.5, ry: 2.2, rz: 2.4 },
    { x: CX + 15, y: 6, z: CZ - 4, rx: 2.3, ry: 2.1, rz: 2.3 },
    { x: CX + 10, y: 6, z: CZ - 3, rx: 2.2, ry: 2.0, rz: 2.2 },
  ];

  for (let i = 0; i < tomatoes.length; i += 1) {
    const t = tomatoes[i];
    g.ellipsoid(t.x, t.y, t.z, t.rx, t.ry, t.rz, pal.tomatoRuby, 'glaze');
    // Glossy specular shoulder highlight
    g.set(t.x - 1, t.y + 2, t.z - 1, pal.tomatoGloss(t.x - 1, t.y + 2, t.z - 1), 'glaze');
    // Roasted skin blister char spot
    g.set(t.x + 1, t.y + 1, t.z + 1, pal.tomatoBlister(t.x + 1, t.y + 1, t.z + 1), 'glaze');
    if (!isLod1) {
      g.set(t.x + 2, t.y, t.z + 1, pal.tomatoBlister(t.x + 2, t.y, t.z + 1), 'glaze');
    }
    // Green calyx star on top of each tomato
    const cy = Math.round(t.y + t.ry);
    g.set(t.x, cy, t.z, pal.vineGreen(t.x, cy, t.z), 'foliage');
    if (!isLod1) {
      g.set(t.x + 1, cy, t.z, pal.vineDark(t.x + 1, cy, t.z), 'foliage');
      g.set(t.x, cy, t.z - 1, pal.vineDark(t.x, cy, t.z - 1), 'foliage');
    }
  }

  // Arching green tomato vine connecting the cluster
  strand(
    g,
    [
      [CX + 5, 9, CZ - 8],
      [CX + 7, 9, CZ - 7],
      [CX + 10, 10, CZ - 6],
      [CX + 12, 9, CZ - 8],
      [CX + 14, 9, CZ - 6],
      [CX + 15, 9, CZ - 4],
    ],
    pal.vineGreen,
    0,
    'foliage'
  );
  // Branchlet down to the front tomato
  strand(
    g,
    [
      [CX + 10, 10, CZ - 6],
      [CX + 10, 9, CZ - 3],
    ],
    pal.vineDark,
    0,
    'foliage'
  );
}

/**
 * Sculpts charred green asparagus spears angled neatly along the front edge
 * of the sizzle tray with woody trimmed ends, grill-charred bands, and pointed tips.
 */
function buildCharredAsparagus(g, pal) {
  const spears = [
    {
      pts: [
        [CX - 14, 5, CZ + 8],
        [CX - 6, 5, CZ + 9],
        [CX + 2, 5, CZ + 10],
        [CX + 7, 6, CZ + 10],
      ],
    },
    {
      pts: [
        [CX - 12, 5, CZ + 10],
        [CX - 4, 5, CZ + 11],
        [CX + 4, 6, CZ + 11],
        [CX + 9, 6, CZ + 11],
      ],
    },
    {
      pts: [
        [CX - 10, 6, CZ + 7],
        [CX - 2, 6, CZ + 8],
        [CX + 5, 6, CZ + 8],
        [CX + 10, 7, CZ + 8],
      ],
    },
    {
      pts: [
        [CX - 15, 5, CZ + 6],
        [CX - 8, 5, CZ + 7],
        [CX - 1, 5, CZ + 9],
      ],
    },
  ];

  for (let sIdx = 0; sIdx < spears.length; sIdx += 1) {
    const { pts } = spears[sIdx];
    const startX = pts[0][0];
    const endX = pts[pts.length - 1][0];
    const spanX = Math.max(1, endX - startX);

    const spearPaint = (x, y, z) => {
      const t = (x - startX) / spanX;
      if (t < 0.14) return pal.asparagusBase(x, y, z);
      if (t > 0.82) return pal.asparagusTip(x, y, z);
      // Periodic dark grill char bands across the roasted stalk
      if (Math.abs(((x + sIdx * 2) % 6) - 3) === 0) {
        return pal.asparagusChar(x, y, z);
      }
      return y >= 6 ? pal.asparagusBright(x, y, z) : pal.asparagusMid(x, y, z);
    };

    strand(g, pts, spearPaint, 0.75, 'foliage');

    // Tapered spearhead tip at the right end
    const tip = pts[pts.length - 1];
    g.ellipsoid(tip[0] + 1.2, tip[1], tip[2], 1.5, 0.85, 0.85, pal.asparagusTip, 'foliage');
  }
}

/**
 * Sculpts golden-caramelized roasted garlic cloves tucked beside the steak and tomatoes.
 */
function buildRoastedGarlic(g, pal) {
  const cloves = [
    { x: CX + 4, y: 5, z: CZ - 9, rx: 1.7, ry: 1.25, rz: 1.3 },
    { x: CX + 2, y: 5, z: CZ - 7, rx: 1.4, ry: 1.2, rz: 1.6 },
    { x: CX + 7, y: 5, z: CZ - 2, rx: 1.5, ry: 1.2, rz: 1.3 },
    { x: CX + 9, y: 5, z: CZ + 6, rx: 1.6, ry: 1.2, rz: 1.3 },
  ];

  for (const c of cloves) {
    g.ellipsoid(c.x, c.y, c.z, c.rx, c.ry, c.rz, pal.garlicGolden, 'plaster');
    // Caramelized toasted tip on each roasted clove
    g.set(c.x + 1, c.y + 1, c.z, pal.garlicToasted(c.x + 1, c.y + 1, c.z), 'glaze');
    g.set(c.x - 1, c.y + 1, c.z, pal.garlicCream(c.x - 1, c.y + 1, c.z), 'plaster');
  }
}

/**
 * Sculpts golden roasted baby potatoes on the right side of the sizzle tray,
 * combining whole blistered skins, creamy roasted halved faces, and rosemary/salt garnish.
 */
function buildBabyPotatoes(g, pal, isLod1) {
  // 3 plump golden roasted baby potatoes
  const potatoes = [
    { x: CX + 14, z: CZ + 2, r0: 2.8, r1: 3.1, r2: 2.4, topY: 8, halved: true },
    { x: CX + 13, z: CZ + 8, r0: 2.6, r1: 2.9, r2: 2.2, topY: 7, halved: false },
    { x: CX + 17, z: CZ + 6, r0: 2.3, r1: 2.6, r2: 1.9, topY: 7, halved: true },
  ];

  for (const p of potatoes) {
    lathe(
      g,
      p.x,
      p.z,
      [
        [4, p.r0],
        [5, p.r1],
        [6, p.r1 - 0.3],
        [p.topY, p.r2],
      ],
      pal.potatoSkin,
      'plaster'
    );

    if (p.halved) {
      // Fluffy golden-cream roasted cut face on top
      g.ellipsoid(p.x, p.topY, p.z, p.r2 - 0.25, 0.55, p.r2 - 0.25, pal.potatoFlesh, 'plaster');
      g.set(p.x + 1, p.topY, p.z - 1, pal.potatoCrisp(p.x + 1, p.topY, p.z - 1), 'glaze');
    } else {
      // Blistered golden-brown whole potato crown
      g.ellipsoid(p.x, p.topY + 0.5, p.z, p.r2 - 0.4, 0.7, p.r2 - 0.4, pal.potatoCrisp, 'plaster');
    }

    // Tiny rosemary needle & flaky sea salt specks (LOD0 only)
    if (!isLod1) {
      g.set(p.x, p.topY + 1, p.z, pal.herbDark(p.x, p.topY + 1, p.z), 'foliage');
      g.set(p.x - 1, p.topY + 1, p.z + 1, pal.saltFlake(p.x - 1, p.topY + 1, p.z + 1), 'sand');
    }
  }

  // Small sprig of roasted rosemary tucked between the potatoes and steak (LOD0 only)
  if (!isLod1) {
    strand(
      g,
      [
        [CX + 10, 6, CZ + 4],
        [CX + 12, 8, CZ + 4],
        [CX + 14, 9, CZ + 3],
      ],
      pal.herbDark,
      0,
      'foliage'
    );
    g.set(CX + 11, 8, CZ + 3, pal.herbBright(CX + 11, 8, CZ + 3), 'foliage');
    g.set(CX + 13, 9, CZ + 4, pal.herbBright(CX + 13, 9, CZ + 4), 'foliage');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const pal = {
    oakMid: paint('timber', 0x8f5b34),
    oakDark: paint('timber', 0x693e20),
    oakEdge: paint('endgrain', 0xa66e42),
    oakGroove: paint('timber', 0x522f17),

    ironBody: paint('metal', 0x2c2f33),
    ironFloor: paint('metal', 0x222529),
    ironRim: paint('metal', 0x42474d),

    steakSear: paint('plaster', 0x7d3b1e),
    steakMid: paint('plaster', 0x632c16),
    steakDark: paint('plaster', 0x451d0e),
    grillChar: paint('ashlar', 0x26120a),
    steakJuicy: paint('plaster', 0x9c3528),
    fatRendered: paint('plaster', 0xc99a5e),
    fatCaramel: paint('plaster', 0xa67035),

    sauceDark: paint('glaze', 0x361c11),
    sauceDeep: paint('glaze', 0x24110a),
    sauceSheen: paint('glaze', 0x5c3420),
    pepperBlack: paint('ashlar', 0x1c1714),
    pepperCore: paint('ashlar', 0x6b5f52),

    butterPat: paint('silk', 0xf7e186),
    butterHighlight: paint('silk', 0xfff2b2),
    butterMelted: paint('glaze', 0xe5b842),

    tomatoRuby: paint('glaze', 0xc9221c),
    tomatoGloss: paint('glaze', 0xf05242),
    tomatoBlister: paint('ashlar', 0x3b1610),
    vineGreen: paint('silk', 0x366e26),
    vineDark: paint('silk', 0x244d19),

    asparagusMid: paint('silk', 0x43782c),
    asparagusBright: paint('silk', 0x5c963c),
    asparagusBase: paint('plaster', 0xa3b86e),
    asparagusTip: paint('silk', 0x524536),
    asparagusChar: paint('ashlar', 0x252c18),

    garlicGolden: paint('plaster', 0xe3c284),
    garlicCream: paint('silk', 0xf2dfb1),
    garlicToasted: paint('plaster', 0x996228),

    potatoSkin: paint('plaster', 0xc48636),
    potatoCrisp: paint('plaster', 0x9e6220),
    potatoFlesh: paint('silk', 0xf0d78c),

    herbBright: paint('silk', 0x4ca642),
    herbDark: paint('silk', 0x295e25),
    saltFlake: paint('plaster', 0xf5f2eb),
  };

  // 1. Flat grounded carved oak steak board (gy = 0..2, bufMinY = 0)
  buildOakBoard(g, pal);

  // 2. Recessed cast-iron sizzle tray with twin side handles
  buildCastIronTray(g, pal);

  // 3. Thick seared ribeye steak with cross-hatched grill marks & fat cap
  const topHeights = buildRibeyeSteak(g, pal);

  // 4. Glossy black-peppercorn reduction sauce & cracked peppercorns (LOD0)
  buildBlackPepperSauce(g, pal, topHeights, isLod1);

  // 5. Melting pat of herb compound butter on top of the steak
  buildCompoundButter(g, pal, isLod1);

  // 6. Blistered vine cherry tomatoes
  buildBlisteredTomatoes(g, pal, isLod1);

  // 7. Charred asparagus spears
  buildCharredAsparagus(g, pal);

  // 8. Roasted garlic cloves
  buildRoastedGarlic(g, pal);

  // 9. Golden roasted baby potatoes with rosemary & flaky salt
  buildBabyPotatoes(g, pal, isLod1);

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
