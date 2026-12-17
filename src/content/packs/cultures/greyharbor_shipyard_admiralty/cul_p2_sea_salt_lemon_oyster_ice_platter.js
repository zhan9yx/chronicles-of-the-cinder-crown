/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/cul_p2_sea_salt_lemon_oyster_ice_platter.js
 * Pack: pack_c4_culture_greyharbor_shipyard_admiralty
 * Greyharbor Admiralty chilled oyster platter: round hammered-pewter platter grounded
 * at gy = 0 with burnished brass rope-twist rim, mounded crystalline pale-cyan crushed
 * ice bed and dark green kelp fronds, six radial half-shell oysters with fluted
 * grey-pearl shells and glossy ivory oyster meat topped with coarse sea-salt flakes,
 * central porcelain cup of ruby shallot-vinegar mignonette sauce, four bright lemon
 * wedges, and a silver oyster fork resting on the rim (no baked cold mist).
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_gh_dish_sea_salt_lemon_oyster_ice_platter';

export const spec = Object.freeze({
  id: entryId,
  name: '海盐柠檬冰鲜生蚝盘',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 4, style: 'chilled_platter' }),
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
        sizeM: Object.freeze([0.38, 0.11, 0.38]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.11, 0.38]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 64;
const GRID_H = 20;
const GRID_D = 64;
const CX = 32;
const CZ = 32;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the flat grounded hammered-pewter Greyharbor Admiralty platter (gy = 0..6)
 * with a burnished brass helical rope-twist maritime rim.
 */
function buildAdmiraltyPlatter(g, pal) {
  // 1. Flat grounded pewter foot ring at gy = 0 (bufMinY = 0)
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 15.8 && r <= 21.4) {
        g.set(CX + dx, 0, CZ + dz, pal.pewterDark(CX + dx, 0, CZ + dz), 'metal');
      }
    }
  }

  // 2. Solid hammered-pewter platter floor (gy = 1..2)
  lathe(
    g,
    CX,
    CZ,
    [
      [1, 22.8],
      [2, 25.4],
    ],
    pal.pewterMid,
    'metal'
  );

  // 3. Flared pewter basin rim (gy = 3..5) and brass rope-twist border (gy = 5..6)
  for (let y = 3; y <= 6; y += 1) {
    const rOut = y === 3 ? 27.2 : y === 4 ? 28.8 : y === 5 ? 30.0 : 30.2;
    const rIn = y === 3 ? 24.5 : y === 4 ? 26.2 : y === 5 ? 27.6 : 28.2;
    const rCeil = Math.ceil(rOut) + 1;

    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const theta = Math.atan2(dz, dx);

        if (y === 6 || (y === 5 && r >= 28.6)) {
          // Burnished brass helical rope-twist maritime rim
          const twist = Math.sin(theta * 36 + r * 1.8);
          const brassFn = twist > 0.2 ? pal.brassBright : twist < -0.35 ? pal.brassDark : pal.brassMid;
          g.set(x, y, z, brassFn(x, y, z), 'metal');
        } else {
          // Hammered pewter dimple shading
          const dimple = Math.sin(dx * 0.9) * Math.cos(dz * 0.9);
          const pFn = dimple > 0.35 ? pal.pewterBright : dimple < -0.35 ? pal.pewterDark : pal.pewterMid;
          g.set(x, y, z, pFn(x, y, z), 'metal');
        }
      }
    }
  }
}

/**
 * Builds the mounded crystalline pale-cyan crushed ice bed (gy = 3..9) and
 * dark green sea-kelp fronds peeking out around the platter.
 */
function buildIceBedAndKelp(g, pal, isLod1) {
  const rMax = 27.2;

  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > rMax) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const h = hash2D(x, z, 29);

      // Gentle central ice mound sloping from gy = 9 near center down to gy = 5 at edge
      const radialFalloff = Math.max(0, 1 - (r / rMax) * (r / rMax));
      const facetBump = Math.sin(dx * 0.72 + dz * 0.51) * Math.cos(dz * 0.63 - dx * 0.44);
      const topY = Math.round(5.0 + radialFalloff * 3.4 + facetBump * 0.85);

      for (let y = 3; y <= topY; y += 1) {
        if (y < topY - 1) {
          g.set(x, y, z, 0xa8dceb, 'glazed_ceramic');
          continue;
        }
        let iceFn = pal.iceCyan;
        if (y === topY && (facetBump > 0.42 || h > 0.74)) {
          iceFn = pal.iceBright;
        } else if (facetBump < -0.38) {
          iceFn = pal.iceDeep;
        }
        g.set(x, y, z, iceFn(x, y, z), 'glazed_ceramic');
      }

      // Fine crystalline crushed-ice shards protruding 1 voxel higher in LOD0
      if (!isLod1 && r < rMax - 1.5 && h > 0.89 && topY <= 9) {
        g.set(x, topY + 1, z, pal.iceBright(x, topY + 1, z), 'glazed_ceramic');
      }
    }
  }

  // Six undulating dark-green sea-kelp fronds radiating beneath the oysters
  for (let i = 0; i < 6; i += 1) {
    const baseAng = (i / 6) * Math.PI * 2 + 0.52;
    const cosA = Math.cos(baseAng);
    const sinA = Math.sin(baseAng);
    const perpX = -sinA;
    const perpZ = cosA;

    for (let s = 8; s <= 25; s += 1) {
      const wave = Math.sin(s * 0.55 + i) * 1.8;
      const halfW = s > 22 ? 1.1 : 2.1;
      for (let w = -2; w <= 2; w += 1) {
        if (Math.abs(w) > halfW) continue;
        const kx = Math.round(CX + cosA * s + perpX * (wave + w));
        const kz = Math.round(CZ + sinA * s + perpZ * (wave + w));
        if (Math.hypot(kx - CX, kz - CZ) > 26.8) continue;

        let topY = 5;
        for (let y = 10; y >= 4; y -= 1) {
          if (g.isSolid(kx, y, kz)) {
            topY = y;
            break;
          }
        }
        const cFn = Math.abs(w) < 0.8 ? pal.kelpLight : w > 0 ? pal.kelpMid : pal.kelpDark;
        g.set(kx, topY + 1, kz, cFn(kx, topY + 1, kz), 1);
      }
    }
  }
}

/**
 * Sculpts one half-shell oyster with fluted grey-pearl outer shell, luminous nacre
 * interior well, plump glossy ivory oyster meat, and coarse sea-salt crystal flakes.
 */
function stampHalfShellOyster(g, pal, centerDist, angle, isLod1) {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const ox = CX + cosA * centerDist;
  const oz = CZ + sinA * centerDist;
  const baseY = 8.4;

  // Local frame: +u points radially outward (wider fluted lip), -u points inward (hinge beak)
  for (let du = -6; du <= 7; du += 1) {
    for (let dv = -6; dv <= 6; dv += 1) {
      // Teardrop oyster shell width profile (narrow beak at -u, broad fluted fan at +u)
      const uNorm = (du + 6) / 13;
      const halfW = 1.6 + Math.sin(Math.pow(uNorm, 0.72) * Math.PI) * 4.4;
      const flute = du > 1 ? Math.cos(dv * 1.45) * 0.45 : 0;
      if (Math.abs(dv) > halfW + flute) continue;

      const wx = Math.round(ox + du * cosA - dv * sinA);
      const wz = Math.round(oz + du * sinA + dv * cosA);
      const vRatio = Math.abs(dv) / Math.max(1, halfW);

      // Gently tilted cupped half-shell rising toward the outer fluted lip
      const tiltLift = (du + 6) * 0.14;
      const cupWall = (vRatio * vRatio) * 1.9 + (du > 4 ? (du - 4) * 0.45 : 0);
      const shellY = Math.round(baseY + tiltLift + cupWall);

      // Exterior fluted grey-slate shell underside
      const shellOuterFn = (du + dv) % 2 === 0 ? pal.shellSlate : pal.shellGrey;
      g.set(wx, shellY - 1, wz, shellOuterFn(wx, shellY - 1, wz), 'glazed_ceramic');

      // Interior pearlescent nacre lining
      const isOuterLip = vRatio > 0.76 || du >= 6 || du <= -5;
      const nacreFn = isOuterLip ? pal.shellGrey : pal.shellPearl;
      g.set(wx, shellY, wz, nacreFn(wx, shellY, wz), 'glazed_ceramic');

      // Plump glossy ivory oyster meat nestled inside the central nacre bowl
      const meatDist = Math.hypot((du - 0.5) / 4.2, dv / 2.8);
      if (meatDist <= 1.0) {
        const meatDome = Math.round(1.6 * Math.sqrt(Math.max(0, 1 - meatDist * meatDist)));
        for (let my = 1; my <= Math.max(1, meatDome); my += 1) {
          const y = shellY + my;
          const isFrill = meatDist > 0.74;
          const meatFn = isFrill
            ? pal.oysterFrill
            : my >= 2
              ? pal.oysterGloss
              : pal.oysterIvory;
          g.set(wx, y, wz, meatFn(wx, y, wz), 'glazed_ceramic');
        }

        // Coarse white sea-salt flakes & tiny mignonette drop on top of the oyster (LOD0)
        if (!isLod1 && meatDist < 0.65) {
          const h = hash2D(wx, wz, 73);
          if (h > 0.78) {
            g.set(wx, shellY + Math.max(1, meatDome) + 1, wz, pal.seaSalt(wx, shellY + 2, wz), 1);
          } else if (meatDist < 0.25) {
            g.set(wx, shellY + Math.max(1, meatDome) + 1, wz, pal.mignonetteRuby(wx, shellY + 2, wz), 'glazed_ceramic');
          }
        }
      }
    }
  }
}

/**
 * Builds the central navy-and-white glazed porcelain cup of ruby shallot-vinegar
 * mignonette sauce (gy = 8..15), 4 bright lemon wedges, and the silver oyster fork.
 */
function buildCenterCupLemonsAndFork(g, pal, isLod1) {
  // 1. Central porcelain mignonette cup (gy = 8..15)
  for (let y = 8; y <= 14; y += 1) {
    const rOut = y <= 9 ? 5.1 : y <= 13 ? 5.9 : 6.2;
    const rIn = y <= 9 ? 0 : 4.6;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isNavyBand = y === 12 || y === 13;
        const cFn = y === 14 ? pal.cupWhite : isNavyBand && r >= rOut - 1.1 ? pal.cupNavy : pal.cupCream;
        g.set(x, y, z, cFn(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // Glossy ruby shallot-vinegar mignonette sauce filling the cup at gy = 12..13
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 4.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      g.set(x, 12, z, pal.mignonetteDeep(x, 12, z), 'glazed_ceramic');
      const h = hash2D(x, z, 83);
      if (!isLod1 && h > 0.82 && r < 3.8) {
        // Fine minced pink shallot flecks floating in the mignonette
        g.set(x, 13, z, pal.shallotPink(x, 13, z), 1);
      } else {
        const sFn = r > 3.6 ? pal.mignonetteDeep : pal.mignonetteRuby;
        g.set(x, 13, z, sFn(x, 13, z), 'glazed_ceramic');
      }
    }
  }

  // 2. Four bright lemon wedges tucked between the oysters around the rim
  const lemonAngles = [0.52, 2.09, 3.66, 5.23];
  for (const ang of lemonAngles) {
    const lx = CX + Math.cos(ang) * 20.5;
    const lz = CZ + Math.sin(ang) * 20.5;
    const yaw = ang + Math.PI * 0.5;
    const cosA = Math.cos(yaw);
    const sinA = Math.sin(yaw);
    const rad = 4.2;

    for (let dy = 0; dy <= 4; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const u = dx * cosA + dz * sinA;
          const v = -dx * sinA + dz * cosA;
          const r = Math.hypot(u, dy - rad * 0.85);
          if (r > rad || dy > rad * 0.88) continue;
          const halfThick = 1.65 * (1 - 0.52 * (dy / rad));
          if (Math.abs(v) > halfThick) continue;

          const x = Math.round(lx + dx);
          const y = 8 + dy;
          const z = Math.round(lz + dz);

          let cFn = pal.lemonFlesh;
          let mat = 'glazed_ceramic';
          if (r >= rad - 0.95) {
            cFn = pal.lemonRind;
          } else if (r >= rad - 1.6) {
            cFn = pal.lemonPith;
            mat = 1;
          }
          g.set(x, y, z, cFn(x, y, z), mat);
        }
      }
    }
  }

  // 3. Polished sterling-silver 3-tined oyster fork resting along the front-right rim
  const forkHandle = [
    [CX + 14, 10.5, CZ + 22],
    [CX + 20, 9.0, CZ + 18],
    [CX + 25, 7.6, CZ + 13],
    [CX + 28, 7.2, CZ + 9],
  ];
  strand(g, forkHandle, pal.silverBright, 0.65, 'metal');

  // Small decorative silver pommel at the outer handle tip
  g.ellipsoid(CX + 28.5, 7.2, CZ + 8.5, 1.15, 0.7, 1.15, pal.silverBright, 'metal');

  // Three delicate splayed oyster fork tines at the inner end
  const tineBase = [CX + 14, 10.5, CZ + 22];
  for (const offset of [
    [-1.2, 1.0],
    [0, 0],
    [1.2, -1.0],
  ]) {
    strand(
      g,
      [
        tineBase,
        [tineBase[0] - 2.6 + offset[0], 11.2, tineBase[2] + 1.8 + offset[1]],
      ],
      pal.silverMid,
      0,
      'metal'
    );
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Hammered pewter platter, brass rope-twist rim & silver oyster fork
    pewterBright: paint('metal', 0xb3bec9),
    pewterMid: paint('metal', 0x8e99a6),
    pewterDark: paint('metal', 0x697380),
    brassBright: paint('metal', 0xf0d17a),
    brassMid: paint('metal', 0xc99a3e),
    brassDark: paint('metal', 0x8f6922),
    silverBright: paint('metal', 0xe8eff5),
    silverMid: paint('metal', 0xc0ccd6),

    // Crystalline crushed ice & dark green sea-kelp fronds
    iceBright: paint('glaze', 0xebfcff),
    iceCyan: paint('glaze', 0xc4effa),
    iceDeep: paint('glaze', 0x87d0e6),
    kelpDark: paint('silk', 0x1a472c),
    kelpMid: paint('silk', 0x2a663d),
    kelpLight: paint('silk', 0x42874f),

    // Half-shell oysters, nacre lining, ivory meat & coarse sea-salt flakes
    shellSlate: paint('glaze', 0x565c63),
    shellGrey: paint('glaze', 0x7e858f),
    shellPearl: paint('glaze', 0xe3e8ed),
    oysterIvory: paint('glaze', 0xede5d3),
    oysterGloss: paint('glaze', 0xfaf5e8),
    oysterFrill: paint('glaze', 0xbdb49d),
    seaSalt: paint('plaster', 0xf7fafc),

    // Central porcelain cup & ruby shallot-vinegar mignonette sauce
    cupWhite: paint('glaze', 0xfffdf8),
    cupCream: paint('glaze', 0xede8dc),
    cupNavy: paint('glaze', 0x203b6b),
    mignonetteRuby: paint('glaze', 0xb5263a),
    mignonetteDeep: paint('glaze', 0x7d1424),
    shallotPink: paint('plaster', 0xf2c2cf),

    // Bright lemon wedges
    lemonRind: paint('glaze', 0xf0ca29),
    lemonPith: paint('plaster', 0xfcf6e3),
    lemonFlesh: paint('glaze', 0xf7e168),
  };

  // 1. Flat grounded hammered-pewter Admiralty platter with brass rope-twist rim
  buildAdmiraltyPlatter(g, pal);

  // 2. Mounded crystalline pale-cyan crushed ice bed & dark green kelp fronds
  buildIceBedAndKelp(g, pal, isLod1);

  // 3. Six radial half-shell oysters with fluted grey-pearl shells & glossy meat
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    stampHalfShellOyster(g, pal, 16.2, angle, isLod1);
  }

  // 4. Central porcelain mignonette cup, 4 bright lemon wedges & silver oyster fork
  buildCenterCupLemonsAndFork(g, pal, isLod1);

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
