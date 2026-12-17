/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_crab_roe_baked_rice_crock.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Crab roe baked rice crock: hand-thrown glazed celadon-and-ochre stoneware baking
 * crock with twin pinched lug handles seated on a braided straw trivet mat, filled
 * with ivory rice under a glistening golden-orange crab-roe and blistered melted
 * cheese crust, topped with two bright crimson crab claws, chopped green chives,
 * and a small porcelain tasting spoon resting across the rim.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_crab_roe_baked_rice_crock';

export const spec = Object.freeze({
  id: entryId,
  name: '蟹黄焗饭陶盅',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 2, style: 'shared_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bowl', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.14, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.28, 0.14, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 48;
const GRID_H = 24;
const GRID_D = 48;
const CX = 24;
const CZ = 24;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Outer radius profile of the hand-thrown baking crock (gy = 2..17).
 */
function crockOuterRadius(y) {
  if (y <= 2) return 14.4;
  if (y <= 6) return 14.4 + (y - 2) * 0.95;
  if (y <= 11) return 18.2 + Math.sin(((y - 6) / 5) * Math.PI) * 0.65;
  if (y <= 15) return 18.2 - (y - 11) * 0.18;
  if (y === 16) return 17.8;
  return 18.4;
}

/**
 * Inner cavity radius of the baking crock (gy = 4..17).
 */
function crockInnerRadius(y) {
  if (y < 4) return 0;
  return Math.max(0, crockOuterRadius(y) - (y >= 16 ? 1.9 : 2.3));
}

/**
 * Builds the flat grounded braided straw trivet mat at gy = 0..1 and the flat
 * unglazed ceramic crock foot ring at gy = 0 (bufMinY = 0).
 */
function buildTrivetAndFoot(g, pal, isLod1) {
  // 1. Flat grounded unglazed ceramic crock foot ring at gy = 0
  for (let dz = -14; dz <= 14; dz += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 10.2 && r <= 13.4) {
        g.set(CX + dx, 0, CZ + dz, pal.footClay(CX + dx, 0, CZ + dz), 1);
      }
    }
  }

  // 2. Concentric braided straw trivet mat surrounding and supporting the crock at gy = 0..1
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 13.5 || r > 21.6) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const theta = Math.atan2(dz, dx);

      // Concentric braided rope rings with alternating herringbone plait shading
      const ringIdx = Math.floor((r - 13.5) / 2.0);
      const chevron = Math.sin(theta * 20 + (ringIdx % 2 === 0 ? 1 : -1) * r * 1.4);
      const isOuterBinding = r >= 20.6;
      const isGroove = Math.abs(((r - 13.5) % 2.0) - 1.9) < 0.25;

      let colorFn = pal.strawMid;
      if (isOuterBinding) {
        colorFn = Math.sin(theta * 36) > 0.15 ? pal.strawBound : pal.strawDark;
      } else if (isGroove) {
        colorFn = pal.strawDark;
      } else if (chevron > 0.25) {
        colorFn = pal.strawLight;
      } else if (chevron < -0.35) {
        colorFn = pal.strawToasted;
      }

      g.set(x, 0, z, colorFn(x, 0, z), 1);

      // Raised woven upper plait at gy = 1 (slightly beveled at the outer edge)
      if (r <= 21.1 && (!isGroove || isLod1)) {
        const topColorFn = isOuterBinding
          ? pal.strawBound
          : chevron > 0
            ? pal.strawLight
            : pal.strawMid;
        g.set(x, 1, z, topColorFn(x, 1, z), 1);
      }
    }
  }
}

/**
 * Builds the hand-thrown celadon-and-ochre stoneware baking crock with organic
 * glaze drip boundary and twin pinched lug handles on -X and +X.
 */
function buildBakingCrock(g, pal, isLod1) {
  // Solid lower ceramic base (gy = 1..3)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 13.6],
      [2, 14.4],
      [3, 15.35],
    ],
    pal.ochreBase,
    'glazed_ceramic'
  );

  // Hollowed stoneware walls (gy = 4..17) with celadon upper glaze over earthy ochre belly
  for (let y = 4; y <= 17; y += 1) {
    const rOut = crockOuterRadius(y);
    const rIn = crockInnerRadius(y);
    const rCeil = Math.ceil(rOut) + 1;

    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const theta = Math.atan2(dz, dx);

        // Kiln-fired celadon glaze drip line over lower ochre clay
        const dripWave =
          Math.sin(theta * 6 + 0.5) * 1.1 +
          Math.cos(theta * 11 - 0.8) * 0.65 +
          Math.sin(theta * 17 + 1.2) * 0.35;
        const celadonStart = 8.4 + dripWave;

        let colorFn = pal.ochreBase;
        if (y === 17) {
          // Toasted iron-ochre rolled lip rim
          colorFn = r >= rOut - 1.0 ? pal.ochreRim : pal.celadonPale;
        } else if (y === 16) {
          colorFn = r <= rIn + 0.9 ? pal.celadonDeep : pal.celadonMid;
        } else if (r <= rIn + 1.1) {
          // Interior glazed wall
          colorFn = y >= 13 ? pal.celadonDeep : pal.ochreDark;
        } else if (y >= celadonStart) {
          // Luminous celadon upper glaze with subtle pooling at the drip edge
          if (y <= celadonStart + 1.15) {
            colorFn = pal.celadonPool;
          } else if (!isLod1 && (y === 11 || y === 14) && r >= rOut - 1.0) {
            colorFn = pal.celadonPale;
          } else {
            colorFn = pal.celadonMid;
          }
        } else if (y <= 5) {
          colorFn = pal.ochreDark;
        }

        g.set(x, y, z, colorFn(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // Twin pinched lug handles on -X and +X (gy = 12..15)
  for (const side of [-1, 1]) {
    for (let y = 12; y <= 15; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let step = 0; step <= 4; step += 1) {
          const rOut = crockOuterRadius(y);
          const arch = 1.0 - (dz * dz) / 18.0;
          const protrude = 3.2 * arch * (y === 13 || y === 14 ? 1.0 : 0.72);
          if (step > protrude) continue;

          const x = Math.round(CX + side * (rOut - 0.6 + step));
          const z = CZ + dz;

          // Hand-pinched thumb indentation on the upper center of the lug
          const isPinch = y === 15 && Math.abs(dz) <= 1 && step >= 1.5;
          if (isPinch) continue;

          const isEdge = step >= protrude - 0.95 || Math.abs(dz) >= 3;
          const colorFn = isEdge
            ? pal.ochreRim
            : y >= 14
              ? pal.celadonPale
              : pal.celadonMid;
          g.set(x, y, z, colorFn(x, y, z), 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Fills the crock with ivory baked rice topped by a glistening golden-orange
 * crab-roe and blistered melted cheese crust around gy = 15..16.
 */
function buildRiceAndCrabRoeCrust(g, pal, isLod1) {
  // 1. Solid ivory baked rice base (gy = 4..14)
  for (let y = 4; y <= 14; y += 1) {
    const rFill = crockInnerRadius(y) + 0.3;
    const rCeil = Math.ceil(rFill);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rFill) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const riceFn = hash2D(x, z, 19) > 0.5 ? pal.riceIvory : pal.riceWarm;
        g.set(x, y, z, riceFn(x, y, z), 1);
      }
    }
  }

  // 2. Domed golden-orange crab-roe and blistered melted cheese crust (gy = 15..16)
  const rTop = crockInnerRadius(16) + 0.35;
  const rCeil = Math.ceil(rTop);
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > rTop) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const blisterWave =
        Math.sin(dx * 0.48 + dz * 0.35) * Math.cos(dz * 0.44 - dx * 0.29) +
        0.45 * Math.sin(dx * 0.9 - dz * 0.7);
      const hNoise = hash2D(x, z, 37);

      // Slight ivory rice peek right along a few edge crevices where cheese shrinks from the crock wall
      const isRicePeek = r > rTop - 1.5 && blisterWave < -0.55;
      if (isRicePeek) {
        g.set(x, 15, z, pal.riceIvory(x, 15, z), 1);
        continue;
      }

      // Base crab-roe and cheese layer at gy = 15
      let color15 = pal.roeGold;
      if (r > rTop - 2.0) {
        color15 = pal.crustToasted;
      } else if (blisterWave > 0.35) {
        color15 = pal.cheeseMelted;
      } else if (blisterWave < -0.3) {
        color15 = pal.roeDeepOrange;
      }
      g.set(x, 15, z, color15(x, 15, z), 'glazed_ceramic');

      // Bubbling dome & golden blistered gratin peaks at gy = 16
      const domeAllow = r < rTop - 1.4 && (blisterWave > -0.25 || r < 9.5);
      if (domeAllow) {
        let color16 = pal.roeBright;
        let mat16 = 'glazed_ceramic';

        if (blisterWave > 0.72) {
          // Caramelized toasted cheese blister crown
          color16 = pal.blisterChar;
          mat16 = 1;
        } else if (blisterWave > 0.42) {
          color16 = pal.crustToasted;
        } else if (blisterWave > 0.05) {
          color16 = pal.cheeseBright;
        } else if (!isLod1 && hNoise > 0.84) {
          // Fine glossy crab-roe granules (LOD0 detail)
          color16 = pal.roeDeepOrange;
        }

        g.set(x, 16, z, color16(x, 16, z), mat16);
      }
    }
  }
}

/**
 * Sculpts a roasted crimson crab pincer (cheliped palm + forked upper/lower claws)
 * protruding upward out of the golden crab-roe crust.
 */
function stampCrabClaw(g, pal, baseX, baseY, baseZ, yaw, tiltSign) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);

  function toWorld(lx, ly, lz) {
    return [
      baseX + lx * cosA - lz * sinA,
      baseY + ly,
      baseZ + lx * sinA + lz * cosA,
    ];
  }

  // Plump lower cheliped joint emerging from the baked crust
  const palmPts = [
    toWorld(-2.4, -0.5, 0),
    toWorld(-0.4, 0.8, 0.2 * tiltSign),
    toWorld(1.8, 1.9, 0.4 * tiltSign),
  ];
  strand(g, palmPts, pal.crabCrimson, 1.55, 'glazed_ceramic');

  // Pale coral underside ridge on the claw palm
  const underPts = [
    toWorld(-1.5, -0.6, -0.4 * tiltSign),
    toWorld(0.8, 0.8, -0.2 * tiltSign),
  ];
  strand(g, underPts, pal.crabCoral, 0.9, 'glazed_ceramic');

  // Upper curved pincer finger (dactyl) curving upward and inward
  const upperFinger = [
    toWorld(1.8, 2.2, 0.6 * tiltSign),
    toWorld(3.8, 3.2, 0.5 * tiltSign),
    toWorld(5.6, 3.3, 0.0),
    toWorld(6.6, 2.7, -0.4 * tiltSign),
  ];
  strand(g, upperFinger.slice(0, 3), pal.crabBright, 0.95, 'glazed_ceramic');
  strand(g, upperFinger.slice(2), pal.clawTipIvory, 0.65, 'glazed_ceramic');

  // Lower fixed pincer finger (pollex) slightly parted from the upper finger
  const lowerFinger = [
    toWorld(1.8, 1.4, -0.4 * tiltSign),
    toWorld(3.9, 1.6, -0.7 * tiltSign),
    toWorld(5.7, 2.0, -0.6 * tiltSign),
  ];
  strand(g, lowerFinger.slice(0, 2), pal.crabDeep, 0.85, 'glazed_ceramic');
  strand(g, lowerFinger.slice(1), pal.clawTipIvory, 0.58, 'glazed_ceramic');
}

/**
 * Places two protruding crimson crab claws and fresh chopped green chives
 * (chive flecks simplified/skipped in LOD1).
 */
function buildToppings(g, pal, isLod1) {
  // Two bright crimson crab claws angled dramatically across the baked crust
  stampCrabClaw(g, pal, CX - 5.5, 16.0, CZ - 3.5, 0.42, 1);
  stampCrabClaw(g, pal, CX + 3.5, 15.8, CZ + 4.5, -2.35, -1);

  // Fresh chopped green chive flecks scattered across the crab-roe cheese crust (LOD0 only)
  if (!isLod1) {
    const chiveSpots = [
      [-8, 1],
      [-5, 6],
      [-1, -8],
      [4, -7],
      [9, -2],
      [8, 5],
      [1, 9],
      [-7, -7],
      [0, -1],
      [6, 1],
      [-2, 4],
      [3, -3],
      [-10, -2],
      [10, 2],
      [-3, 10],
      [2, -11],
      [-9, 5],
      [7, -8],
    ];

    for (let i = 0; i < chiveSpots.length; i += 1) {
      const [cdx, cdz] = chiveSpots[i];
      const cx = CX + cdx;
      const cz = CZ + cdz;

      let topY = 15;
      for (let y = 18; y >= 14; y -= 1) {
        if (g.isSolid(cx, y, cz)) {
          topY = y;
          break;
        }
      }
      // Avoid placing chives directly atop the tall crab claw tips
      if (topY > 17) continue;

      const gy = Math.min(GRID_H - 2, topY + 1);
      const chiveFn = i % 3 === 0 ? pal.chiveBright : i % 3 === 1 ? pal.chiveMid : pal.chiveDeep;
      g.set(cx, gy, cz, chiveFn(cx, gy, cz), 1);
      if (i % 2 === 0) {
        g.set(cx + 1, gy, cz, pal.chiveMid(cx + 1, gy, cz), 1);
      } else {
        g.set(cx, gy, cz + 1, pal.chiveBright(cx, gy, cz + 1), 1);
      }
    }
  }
}

/**
 * Sculpts a small glazed porcelain tasting spoon dipping into the front-left
 * crab-roe crust and resting its upturned handle across the back-right rim.
 */
function buildPorcelainSpoon(g, pal) {
  // Small oval porcelain spoon bowl resting on the crust at (-7, 16.5, +6)
  const spX = CX - 7;
  const spY = 16.6;
  const spZ = CZ + 6;

  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        // Oval scoop oriented diagonally toward (+X, -Z)
        const u = (dx - dz) * 0.707;
        const v = (dx + dz) * 0.707;
        const d = (u * u) / (3.3 * 3.3) + (v * v) / (2.3 * 2.3) + ((dy + 0.3) * (dy + 0.3)) / (1.7 * 1.7);
        if (d > 1.0) continue;

        const x = Math.round(spX + dx);
        const y = Math.round(spY + dy);
        const z = Math.round(spZ + dz);

        if (dy >= 0 && Math.hypot(u / 2.2, v / 1.4) < 1.0) {
          // Tiny golden dab of crab-roe scooped inside the porcelain spoon
          if (dy === 0) {
            g.set(x, y, z, pal.roeBright(x, y, z), 'glazed_ceramic');
          } else {
            g.clear(x, y, z);
          }
          continue;
        }

        const isRim = dy >= 0 && Math.hypot(u / 2.5, v / 1.7) >= 0.95;
        g.set(x, y, z, (isRim ? pal.spoonWhite : pal.spoonCream)(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // Slender upturned porcelain handle resting squarely across the rim at (+12, 18, -12)
  const handlePts = [
    [spX + 2.0, spY + 0.4, spZ - 2.0],
    [CX - 2, 17.5, CZ + 1],
    [CX + 4, 17.9, CZ - 5],
    [CX + 10, 18.2, CZ - 11],
    [CX + 14, 19.2, CZ - 15],
    [CX + 18, 21.0, CZ - 19],
  ];
  strand(g, handlePts, pal.spoonWhite, 0.75, 'glazed_ceramic');

  // Delicate celadon-blue glazed accent tip on the upturned spoon handle
  const tipX = CX + 18;
  const tipY = 21.2;
  const tipZ = CZ - 19;
  g.ellipsoid(tipX, tipY, tipZ, 1.2, 0.85, 1.2, pal.spoonAccent, 'glazed_ceramic');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Braided straw trivet mat & unglazed ceramic foot
    footClay: paint('ashlar', 0x876a52),
    strawLight: paint('thatch', 0xdcb978),
    strawMid: paint('thatch', 0xc29854),
    strawToasted: paint('thatch', 0xa67a3a),
    strawDark: paint('thatch', 0x7d5726),
    strawBound: paint('plaster', 0x916431),

    // Celadon-and-ochre hand-thrown baking crock
    ochreBase: paint('glaze', 0xa16838),
    ochreDark: paint('glaze', 0x754723),
    ochreRim: paint('glaze', 0x6b401e),
    celadonMid: paint('glaze', 0x7ea38e),
    celadonPale: paint('glaze', 0x9ec2ac),
    celadonPool: paint('glaze', 0x5c8570),
    celadonDeep: paint('glaze', 0x4f7360),

    // Ivory rice, golden-orange crab roe & blistered melted cheese crust
    riceIvory: paint('plaster', 0xf4ecd9),
    riceWarm: paint('plaster', 0xe3d4b8),
    roeGold: paint('glaze', 0xe3821e),
    roeBright: paint('glaze', 0xf59f2c),
    roeDeepOrange: paint('glaze', 0xc75612),
    cheeseMelted: paint('glaze', 0xf2c95e),
    cheeseBright: paint('glaze', 0xffe28f),
    crustToasted: paint('glaze', 0xb85a18),
    blisterChar: paint('ashlar', 0x7a3410),

    // Bright crimson crab claws
    crabCrimson: paint('glaze', 0xcf2b1e),
    crabBright: paint('glaze', 0xeb4c2d),
    crabDeep: paint('glaze', 0x911910),
    crabCoral: paint('glaze', 0xf08c69),
    clawTipIvory: paint('plaster', 0xf5e8d0),

    // Chopped green chives
    chiveDeep: paint('silk', 0x2a782f),
    chiveMid: paint('silk', 0x49a642),
    chiveBright: paint('silk', 0x78cf5d),

    // Small porcelain tasting spoon
    spoonWhite: paint('glaze', 0xf7f3ea),
    spoonCream: paint('glaze', 0xe5dcc9),
    spoonAccent: paint('glaze', 0x567f8c),
  };

  // 1. Grounded ceramic crock foot ring & braided straw trivet mat at gy = 0
  buildTrivetAndFoot(g, pal, isLod1);

  // 2. Hand-thrown glazed celadon-and-ochre stoneware baking crock with twin pinched lugs
  buildBakingCrock(g, pal, isLod1);

  // 3. Ivory baked rice under glistening golden-orange crab roe & blistered melted cheese
  buildRiceAndCrabRoeCrust(g, pal, isLod1);

  // 4. Two protruding bright crimson crab claws and fresh chopped chives
  buildToppings(g, pal, isLod1);

  // 5. Small porcelain tasting spoon resting across the rim
  buildPorcelainSpoon(g, pal);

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
