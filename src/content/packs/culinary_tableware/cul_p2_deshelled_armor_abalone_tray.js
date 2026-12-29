/**
 * @file src/content/packs/culinary_tableware/cul_p2_deshelled_armor_abalone_tray.js
 * Session 4 Phase 2 Wave P2C01 (seat neon04):
 * Coastal chilled seafood prep tray featuring a grounded dark slate slab framed
 * in deep teal-lacquered cedar with brass corner clasps, crystalline pale-cyan
 * crushed ice bed, dark green sea-kelp fronds, four plump deshelled armor-abalone
 * medallions with diamond cross-hatch scoring and ruffled iridescent mantles,
 * two halved iridescent armor-abalone shells at the rear edge, fresh lemon slices,
 * and a ceramic dipping sauce cup filled with amber soy-ginger glaze.
 */

import { grid, paint, lathe, strand, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_dish_ing_deshelled_armor_abalone_tray';

export const spec = Object.freeze({
  id: entryId,
  name: '去壳铁甲鲍鱼鲜盘',
  category: 'small_prop',
  subCategory: 'culinary_ingredient_tray',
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
        sizeM: Object.freeze([0.38, 0.12, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.12, 0.30]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function stampTrayBaseAndFrame(g, pal, isLod1) {
  // Strictly flat grounded base at gy = 0..2 covering full tray footprint
  g.box(2, 0, 2, 61, 2, 47, pal.slateDark, 'stone');

  // Inner dark slate serving slab (y = 0..3)
  g.box(5, 0, 5, 58, 3, 44, pal.slateSlab, 'stone');

  // Subtle recessed slate channel lines near perimeter in LOD0
  if (!isLod1) {
    for (let x = 7; x <= 56; x += 1) {
      g.set(x, 3, 7, pal.slateDark(x, 3, 7), 'stone');
      g.set(x, 3, 42, pal.slateDark(x, 3, 42), 'stone');
    }
  }

  // Deep teal-lacquered cedar outer frame grounded at y = 0..6
  g.box(1, 0, 1, 62, 5, 4, pal.tealCedar, 'timber');   // rear wall
  g.box(1, 0, 45, 62, 5, 48, pal.tealCedar, 'timber'); // front wall
  g.box(1, 0, 1, 4, 5, 48, pal.tealCedar, 'timber');   // left wall
  g.box(59, 0, 1, 62, 5, 48, pal.tealCedar, 'timber'); // right wall

  // Glossy lacquered top rim lip (y = 6) & inner bevel (y = 4..5)
  g.box(1, 6, 1, 62, 6, 4, pal.tealLacquer, 'glaze');
  g.box(1, 6, 45, 62, 6, 48, pal.tealLacquer, 'glaze');
  g.box(1, 6, 1, 4, 6, 48, pal.tealLacquer, 'glaze');
  g.box(59, 6, 1, 62, 6, 48, pal.tealLacquer, 'glaze');

  g.box(5, 4, 5, 58, 4, 5, pal.tealLacquer, 'glaze');
  g.box(5, 4, 44, 58, 4, 44, pal.tealLacquer, 'glaze');
  g.box(5, 4, 5, 5, 4, 44, pal.tealLacquer, 'glaze');
  g.box(58, 4, 5, 58, 4, 44, pal.tealLacquer, 'glaze');

  // Brass corner clasps wrapping all 4 corners
  const corners = [
    [1, 1, 1, 1],
    [62, 1, -1, 1],
    [1, 48, 1, -1],
    [62, 48, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    // L-shaped side straps along X and Z (y = 1..6)
    g.box(cx, 1, cz, cx + sx * 6, 6, cz + sz * 1, pal.brass, 'brass');
    g.box(cx, 1, cz, cx + sx * 1, 6, cz + sz * 6, pal.brass, 'brass');
    // Top corner cap plate (y = 6..7)
    g.box(cx, 6, cz, cx + sx * 5, 6, cz + sz * 3, pal.brass, 'brass');
    g.box(cx, 6, cz, cx + sx * 3, 6, cz + sz * 5, pal.brass, 'brass');
    g.box(cx, 7, cz, cx + sx * 3, 7, cz + sz * 3, pal.brassBright, 'brass');

    if (!isLod1) {
      // Corner rivets
      g.set(cx + sx * 4, 7, cz + sz * 2, pal.brassDark(cx, 7, cz), 'brass');
      g.set(cx + sx * 2, 7, cz + sz * 4, pal.brassDark(cx, 7, cz), 'brass');
      g.set(cx + sx * 5, 3, cz, pal.brassBright(cx, 3, cz), 'brass');
      g.set(cx, 3, cz + sz * 5, pal.brassBright(cx, 3, cz), 'brass');
    }
  }
}

function stampCrushedIceBed(g, pal, isLod1) {
  const iceMat = 'ice';

  // Continuous chilled ice foundation inside the slate basin (y = 4..5)
  for (let z = 6; z <= 43; z += 1) {
    for (let x = 6; x <= 57; x += 1) {
      // Leave clean circular seat for the ceramic sauce cup at (50, 35)
      const distCup = Math.hypot(x - 50, z - 35);
      if (distCup < 5.6) continue;

      const rearSlope = z < 18 ? 1 : 0;
      const topY = 5 + rearSlope;
      for (let y = 4; y <= topY; y += 1) {
        const col = y === 4 ? pal.iceDeep : y === 5 ? pal.iceMid : pal.iceCyan;
        g.set(x, y, z, col(x, y, z), iceMat);
      }
    }
  }

  if (isLod1) {
    // Simplified solid terraced ice mound in LOD1 (no fine scattered facets)
    g.box(10, 6, 8, 52, 6, 39, pal.iceMid, iceMat);
    g.clearBox(44, 6, 29, 56, 7, 41);
    g.box(12, 7, 9, 50, 7, 17, pal.iceCyan, iceMat);
    return;
  }

  // LOD0: Sculpted overlapping crystalline pale-cyan crushed ice cubes
  for (let gz = 7; gz <= 41; gz += 3) {
    for (let gx = 7; gx <= 55; gx += 3) {
      const distCup = Math.hypot(gx - 50, gz - 35);
      if (distCup < 7.2) continue;

      const h1 = hash2D(gx, gz, 11);
      const h2 = hash2D(gx, gz, 29);
      const cx = gx + (h1 > 0.5 ? 1 : 0);
      const cz = gz + (h2 > 0.5 ? 1 : 0);
      const rearBoost = cz < 18 ? 1 : 0;
      const cubeW = h1 > 0.65 ? 2 : 1;
      const cubeD = h2 > 0.65 ? 2 : 1;
      const cubeTop = 6 + rearBoost + (h1 + h2 > 1.25 ? 1 : 0);

      for (let y = 5; y <= cubeTop; y += 1) {
        for (let dz = 0; dz <= cubeD; dz += 1) {
          for (let dx = 0; dx <= cubeW; dx += 1) {
            const x = cx + dx;
            const z = cz + dz;
            if (x < 6 || x > 57 || z < 6 || z > 43) continue;
            if (Math.hypot(x - 50, z - 35) < 6.0) continue;
            // Bevel one corner of top layer for faceted crystal look
            if (y === cubeTop && dx === cubeW && dz === cubeD && h1 > 0.45) continue;
            const col = y === cubeTop && (dx === 0 || dz === 0)
              ? pal.iceFrost
              : y >= 6
                ? pal.iceCyan
                : pal.iceMid;
            g.set(x, y, z, col(x, y, z), iceMat);
          }
        }
      }
    }
  }
}

function stampSeaKelpFronds(g, pal, isLod1) {
  // 4 broad undulating dark-green sea-kelp fronds arranged beneath the abalone medallions
  const fronds = [
    { x0: 27, z0: 17, x1: 11, z1: 24, bend: -2.2, halfW: 3.4 },
    { x0: 29, z0: 18, x1: 15, z1: 39, bend: 2.5, halfW: 3.6 },
    { x0: 31, z0: 18, x1: 42, z1: 37, bend: -2.0, halfW: 3.5 },
    { x0: 33, z0: 17, x1: 49, z1: 23, bend: 1.8, halfW: 3.0 },
  ];

  for (let fi = 0; fi < fronds.length; fi += 1) {
    const f = fronds[fi];
    const steps = isLod1 ? 10 : 18;
    const dx = f.x1 - f.x0;
    const dz = f.z1 - f.z0;
    const len = Math.max(1, Math.hypot(dx, dz));
    const nx = -dz / len;
    const nz = dx / len;

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const arch = Math.sin(t * Math.PI);
      const px = f.x0 + dx * t + nx * f.bend * arch;
      const pz = f.z0 + dz * t + nz * f.bend * arch;
      const py = 6.5 + Math.sin(t * Math.PI * 2.2 + fi) * 0.7;
      const w = Math.max(1.0, f.halfW * Math.sin(Math.min(1, t * 0.92 + 0.08) * Math.PI));

      const wSteps = Math.ceil(w);
      for (let s = -wSteps; s <= wSteps; s += 1) {
        const u = s / Math.max(1, w);
        if (Math.abs(u) > 1) continue;
        const ripple = isLod1 ? 0 : Math.sin(t * 14 + fi * 2) * 0.45 * Math.abs(u);
        const vx = Math.round(px + nx * s);
        const vz = Math.round(pz + nz * s);
        const vy = Math.round(py + ripple);
        if (vx < 6 || vx > 57 || vz < 6 || vz > 43) continue;
        if (Math.hypot(vx - 50, vz - 35) < 6.4) continue;
        const col = Math.abs(s) <= 0.6
          ? pal.kelpVein
          : Math.abs(u) > 0.72
            ? pal.kelpDark
            : pal.kelpMid;
        g.set(vx, vy, vz, col(vx, vy, vz), 'foliage');
        // Anchor kelp cleanly onto ice below so no floating slivers occur
        if (vy > 6) {
          g.set(vx, vy - 1, vz, pal.kelpDark(vx, vy - 1, vz), 'foliage');
        }
      }
    }
  }

  // LOD0 only: delicate curled kelp edge flecks tucked around the bed
  if (!isLod1) {
    const flecks = [
      [13, 7, 19], [14, 7, 20], [26, 7, 29], [27, 8, 30],
      [42, 7, 27], [43, 7, 28], [32, 7, 39], [33, 7, 38],
      [18, 7, 40], [19, 7, 41], [45, 7, 20], [46, 7, 21],
    ];
    for (const [fx, fy, fz] of flecks) {
      g.set(fx, fy, fz, pal.kelpMid(fx, fy, fz), 'foliage');
    }
  }
}

function stampAbaloneMedallion(g, cx, cz, yBase, angle, pal, isLod1) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const rx = 6.2;
  const rz = 4.6;
  const h = 4.6; // Top reaches yBase + 4.6 (~11.6 -> 0.066m foodSurfaceY)

  for (let dy = 0; dy <= 5; dy += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        // Rotate into medallion local space
        const lx = dx * ca + dz * sa;
        const lz = -dx * sa + dz * ca;
        const nx = lx / rx;
        const nz = lz / rz;
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.25) continue;

        const r = Math.sqrt(r2);
        const theta = Math.atan2(nz, nx);
        const vx = Math.round(cx + dx);
        const vz = Math.round(cz + dz);
        const vy = yBase + dy;

        // Outer ruffled iridescent blue-green mantle ring (yBase .. yBase + 2)
        const ruffle = isLod1 ? 0.03 : 0.09 * Math.sin(theta * 7 + cx * 0.3);
        const outerEdge = 1.0 + ruffle;

        if (dy <= 2 && r >= 0.72 && r <= outerEdge) {
          const mantleWave = Math.sin(theta * 5 + dy * 1.4);
          const col = dy === 0
            ? pal.mantleDeep
            : mantleWave > 0.35
              ? pal.mantleIridescent
              : pal.mantleTeal;
          g.set(vx, vy, vz, col(vx, vy, vz));
          continue;
        }

        // Plump creamy ivory-pearl flesh dome
        const fleshR = r / 0.84;
        if (fleshR <= 1.0) {
          const domeH = h * Math.sqrt(Math.max(0, 1 - fleshR * fleshR * 0.88));
          if (dy <= domeH) {
            const isTopSurface = dy >= Math.floor(domeH);
            if (!isLod1 && isTopSurface && dy >= 3 && fleshR < 0.84) {
              // Diamond cross-hatch scoring across the creamy abalone crown
              const u = Math.round(lx + lz);
              const v = Math.round(lx - lz);
              const isGroove = (((u % 3) + 3) % 3 === 0) || (((v % 3) + 3) % 3 === 0);
              const col = isGroove
                ? pal.fleshScore
                : fleshR < 0.45
                  ? pal.fleshPearl
                  : pal.fleshBase;
              g.set(vx, vy, vz, col(vx, vy, vz));
            } else {
              const col = dy <= 1
                ? pal.fleshWarm
                : fleshR < 0.48 && dy >= 3
                  ? pal.fleshPearl
                  : pal.fleshBase;
              g.set(vx, vy, vz, col(vx, vy, vz));
            }
          }
        }
      }
    }
  }
}

function stampHalvedAbaloneShell(g, cx, cz, yBase, yaw, pal, isLod1) {
  const cyaw = Math.cos(yaw);
  const syaw = Math.sin(yaw);
  const tilt = 0.62; // Reclined backward against the rear rim
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);

  const rx = 7.4;
  const ry = 5.4;

  // Sweep oval shell plate in local (u, v) coordinates
  const uStep = isLod1 ? 0.85 : 0.55;
  const vStep = isLod1 ? 0.85 : 0.55;

  for (let v = -ry; v <= ry; v += vStep) {
    for (let u = -rx; u <= rx; u += uStep) {
      const nu = u / rx;
      const nv = v / ry;
      const r2 = nu * nu + nv * nv;
      if (r2 > 1.0) continue;

      const r = Math.sqrt(r2);
      // Concave bowl depth (nacre interior faces +Z)
      const bowlDepth = (1.0 - r2) * 2.4;

      // Exterior armored shell layer (thickness 2 voxels behind bowl)
      for (let layer = 0; layer <= 1; layer += 1) {
        const localZ = -bowlDepth - layer * 1.1;
        const localY = v + ry * 0.78;
        // Apply backward tilt around X axis
        const ty = localY * ct - localZ * st;
        const tz = localY * st + localZ * ct;
        // Apply yaw around Y axis
        const wx = cx + u * cyaw - tz * syaw;
        const wz = cz + u * syaw + tz * cyaw;
        const wy = yBase + ty;

        const ix = Math.round(wx);
        const iy = Math.round(wy);
        const iz = Math.round(wz);
        if (ix < 5 || ix > 58 || iz < 5 || iz > 44 || iy < 5 || iy > 19) continue;

        if (layer === 0) {
          // Lustrous iridescent mother-of-pearl interior gradient
          const band = nu * 1.6 + nv * 1.1 + r * 0.8;
          let col = pal.nacreAqua;
          let mat = 'glaze';
          if (r > 0.86) {
            col = pal.shellArmor;
            mat = 'scale';
          } else if (band < -0.35) col = pal.nacreViolet;
          else if (band < 0.35) col = pal.nacreTeal;
          else if (band < 0.95) col = pal.nacreAqua;
          else col = pal.nacrePearl;
          g.set(ix, iy, iz, col(ix, iy, iz), mat);
        } else {
          // Armored ribbed slate-teal exterior back
          const rib = Math.sin(Math.atan2(nv, nu) * 10);
          const col = rib > 0.2 ? pal.shellRidge : pal.shellArmor;
          g.set(ix, iy, iz, col(ix, iy, iz), 'scale');
        }
      }
    }
  }

  // Grounding cradle wedge under shell bottom so it seats firmly into the ice bed
  g.ellipsoid(cx, yBase + 1, cz + 1, 5.2, 1.4, 2.2, pal.shellArmor, 'scale');

  // LOD0 only: characteristic row of 4 small respiratory pore tubercles along upper arc
  if (!isLod1) {
    for (let p = 0; p < 4; p += 1) {
      const pu = -3.4 + p * 2.1;
      const pv = 2.6 + Math.sin(p * 0.7) * 0.6;
      const localY = pv + ry * 0.78;
      const localZ = -1.6;
      const ty = localY * ct - localZ * st;
      const tz = localY * st + localZ * ct;
      const wx = Math.round(cx + pu * cyaw - tz * syaw);
      const wz = Math.round(cz + pu * syaw + tz * cyaw);
      const wy = Math.round(yBase + ty);
      if (wx >= 6 && wx <= 57 && wz >= 6 && wz <= 43 && wy >= 6 && wy <= 19) {
        g.set(wx, wy, wz, pal.mantleDeep(wx, wy, wz), 'scale');
      }
    }
  }
}

function stampLemonSlice(g, cx, yBase, cz, angle, pal, isLod1) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const radius = 4.2;

  // Standing tilted half-wheel lemon slice seated cleanly on the ice bed
  for (let h = 0; h <= 4; h += 1) {
    for (let s = -4; s <= 4; s += 1) {
      const dist = Math.hypot(s, h);
      if (dist > radius) continue;

      // Slight tilt along normal so the slice leans naturally
      const lean = h * 0.35;
      const vx = Math.round(cx + s * ca - lean * sa);
      const vz = Math.round(cz + s * sa + lean * ca);
      const vy = yBase + h;
      if (vx < 6 || vx > 57 || vz < 6 || vz > 43) continue;

      let col = pal.lemonPulp;
      let mat = 'glaze';
      if (dist >= radius - 0.85) {
        col = pal.lemonRind;
        mat = 'plaster';
      } else if (dist >= radius - 1.65) {
        col = pal.lemonPith;
        mat = 'plaster';
      } else if (!isLod1 && (Math.abs(s) === 0 || Math.abs(Math.abs(s) - h) <= 0)) {
        col = pal.lemonPith;
        mat = 'plaster';
      }

      g.set(vx, vy, vz, col(vx, vy, vz), mat);
      // 2-voxel slice thickness along slice normal
      const bx = Math.round(cx + s * ca - (lean + 1.0) * sa);
      const bz = Math.round(cz + s * sa + (lean + 1.0) * ca);
      if (bx >= 6 && bx <= 57 && bz >= 6 && bz <= 43) {
        const isRind = dist >= radius - 1.0;
        g.set(bx, vy, bz, isRind ? pal.lemonRind(bx, vy, bz) : col(bx, vy, bz), isRind ? 'plaster' : mat);
      }
    }
  }
}

function stampDippingSauceCup(g, cx, cz, pal) {
  // Turned stoneware dipping cup seated directly on the slate slab (y = 4..11)
  lathe(
    g,
    cx,
    cz,
    [
      [4, 4.3],
      [5, 5.2],
      [7, 5.8],
      [10, 6.2],
      [11, 6.0],
    ],
    pal.ceramicBody,
    'glaze'
  );

  // Contrasting pale ceramic lip on rim (y = 11)
  g.ellipsoid(cx, 11, cz, 6.1, 0.55, 6.1, pal.ceramicRim, 'glaze');

  // Dry hollow cup interior (y = 6..11); zero static baked liquid or floating flecks
  // Runtime fluid is populated via top-level fluidContainers / defaultRecipe.
  for (let y = 6; y <= 11; y += 1) {
    const ir = y >= 10 ? 4.5 : 4.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(64, 22, 50, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    slateDark: paint('ashlar', 0x252b33),
    slateSlab: paint('ashlar', 0x323b46),
    tealCedar: paint('timber', 0x16444a),
    tealLacquer: paint('glaze', 0x1e5c63),
    brass: paint('metal', 0xd1a247),
    brassBright: paint('metal', 0xe8c36b),
    brassDark: paint('metal', 0x946b24),
    iceDeep: paint('glaze', 0x9fd3e8),
    iceMid: paint('glaze', 0xc3e8f7),
    iceCyan: paint('glaze', 0xd6f2fc),
    iceFrost: paint('glaze', 0xedfaff),
    kelpDark: paint('silk', 0x1a472a),
    kelpMid: paint('silk', 0x2a6639),
    kelpVein: paint('silk', 0x3e8248),
    fleshBase: paint('plaster', 0xf2e6cf),
    fleshPearl: paint('glaze', 0xfcf6e8),
    fleshWarm: paint('plaster', 0xdfcba8),
    fleshScore: paint('plaster', 0xc2a378),
    mantleDeep: paint('scale', 0x163d45),
    mantleTeal: paint('scale', 0x1f6664),
    mantleIridescent: paint('glaze', 0x2f8c80),
    shellArmor: paint('scale', 0x2a484c),
    shellRidge: paint('ashlar', 0x43666b),
    nacreTeal: paint('glaze', 0x37a39b),
    nacreAqua: paint('glaze', 0x76d6cf),
    nacreViolet: paint('glaze', 0x9d90c7),
    nacrePearl: paint('glaze', 0xe4eff2),
    lemonRind: paint('plaster', 0xe8bf22),
    lemonPith: paint('plaster', 0xf7f2df),
    lemonPulp: paint('glaze', 0xf6de52),
    ceramicBody: paint('glaze', 0x294554),
    ceramicRim: paint('glaze', 0xd9ceb8),
    soyDeep: paint('glaze', 0x6b280c),
    soyAmber: paint('glaze', 0xb35517),
    soyHighlight: paint('glaze', 0xdc8c2e),
    gingerGold: paint('plaster', 0xf0d27a),
    scallionGreen: paint('silk', 0x46963d),
  };

  // 1. Grounded dark slate slab, deep teal-lacquered cedar rim, brass corner clasps
  stampTrayBaseAndFrame(g, pal, isLod1);

  // 2. Bed of crystalline pale-cyan crushed ice cubes
  stampCrushedIceBed(g, pal, isLod1);

  // 3. Dark green sea-kelp fronds layered over the ice
  stampSeaKelpFronds(g, pal, isLod1);

  // 4. Two halved iridescent armor-abalone shells resting at the rear edge
  stampHalvedAbaloneShell(g, 21, 11, 6, 0.14, pal, isLod1);
  stampHalvedAbaloneShell(g, 43, 11, 6, -0.16, pal, isLod1);

  // 5. Four plump deshelled armor-abalone medallions (creamy scored flesh + ruffled mantle)
  stampAbaloneMedallion(g, 18, 22, 7, 0.22, pal, isLod1);
  stampAbaloneMedallion(g, 35, 22, 7, -0.18, pal, isLod1);
  stampAbaloneMedallion(g, 21, 34, 7, -0.24, pal, isLod1);
  stampAbaloneMedallion(g, 37, 33, 7, 0.20, pal, isLod1);

  // 6. Fresh lemon slices along the front and left edge of the ice bed
  stampLemonSlice(g, 11, 6, 37, 0.55, pal, isLod1);
  stampLemonSlice(g, 29, 6, 40, -0.15, pal, isLod1);
  if (!isLod1) {
    // Decorative thin kelp curl bridging the front lemon slices
    strand(g, [[15, 7, 39], [20, 7, 40], [24, 7, 40]], pal.kelpMid, 0, 'foliage');
  }

  // 7. Dry hollow ceramic dipping sauce cup (runtime soy_ginger_dipping_sauce via fluidContainers)
  stampDippingSauceCup(g, 50, 35, pal);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.dryShellOnly = dryShellOnly;
  handle.defaultRecipe = defaultRecipe;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}

export const dryShellOnly = true;
export const defaultRecipe = 'soy_ginger_dipping_sauce';
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c2_dish_ing_deshelled_armor_abalone_tray_dipping_cup',
    kind: 'dipping_sauce_cup',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacityLiters: 0.08,
    defaultRecipe: 'soy_ginger_dipping_sauce',
  }),
]);
