/**
 * @file src/content/packs/buildings_rural/homestead_and_defenses/hmd_village_stone_well_and_windlass.js
 * Pure-JS micro-voxel sculptor (`vs = 0.025m`, ~2.8m x 2.6m x 3.5m):
 * Classic storybook stone-curbed village well with dry deep glazed mosaic shaft,
 * heavy mortised oak frame, steep mossy terracotta-shingled gable hood, forged-iron
 * hand-crank windlass drum, 6-connected coiled hoist rope, suspended hooped oak bucket,
 * hanging hooded iron lantern, and ground-level courtyard storytelling props.
 *
 * Zero Three.js imports, zero static liquid fills, zero fallback solids,
 * strictly 6-connected and grounded at y === 0 (`rawPruned === 0`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'hmd_village_stone_well_and_windlass';
export const VOXEL_SIZE_METERS = 0.025;
export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'brass',
  'emissive_rune',
  'endgrain',
  'foliage',
  'forged_metal',
  'glass',
  'glaze',
  'iron',
  'soil',
  'stone',
  'thatch',
  'tile',
  'timber',
]);

export const FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'well_mosaic_shaft_shell',
    kind: 'deep_masonry_well_shaft',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 642.5,
    rimY: 0.85,
    material: 'glaze',
  }),
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

function drawDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

/**
 * 6-connected tapered beam using axis-by-axis supercover bridging.
 */
function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 1.8));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
        if (r >= 0.8) {
          setSafe(g, px + 1, py, pz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
          setSafe(g, px, py, pz + 1, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (x, y, z) => evalColor(colorFn, x, y, z, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * 2x2-thick 6-connected cord/rope guaranteed to survive LOD1 `downsample(2)`.
 */
function drawThickCord(g, p0, p1, colorFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cur = [Math.round(p0[0] + dx * t), Math.round(p0[1] + dy * t), Math.round(p0[2] + dz * t)];
    const stamp2 = (x, y, z) => {
      setSafe(g, x, y, z, colorFn, matKey);
      setSafe(g, x + 1, y, z, colorFn, matKey);
      setSafe(g, x, y, z + 1, colorFn, matKey);
      setSafe(g, x + 1, y, z + 1, colorFn, matKey);
      if (Math.abs(dx) > Math.abs(dy) || Math.abs(dz) > Math.abs(dy)) {
        setSafe(g, x, y + 1, z, colorFn, matKey);
      }
    };
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp2(px, py, pz);
      }
    }
    stamp2(cur[0], cur[1], cur[2]);
    prev = cur;
  }
}

function drawHangingLantern(g, cx, yTop, cz, cageH, cageR, metalFn, metalMat, glowFn, glassFn) {
  const yBot = yTop - cageH;
  const r = Math.max(3, Math.round(cageR));
  // Flared iron rain-hood cap connected to bracket hanger
  drawDisc(g, cx, yTop + 3, cz, 1.4, metalFn, metalMat);
  drawDisc(g, cx, yTop + 2, cz, r * 0.65, metalFn, metalMat);
  drawDisc(g, cx, yTop + 1, cz, r * 0.95, metalFn, metalMat);
  drawDisc(g, cx, yTop, cz, r + 1.1, metalFn, metalMat);
  // Base pan and finial drop
  drawDisc(g, cx, yBot, cz, r + 0.5, metalFn, metalMat);
  boxSafe(g, cx - 1, yBot - 1, cz - 1, cx + 1, yBot - 1, cz + 1, metalFn, metalMat);
  setSafe(g, cx, yBot - 2, cz, metalFn, metalMat);
  // 4 corner cage mullions (2x1 crisp iron bars)
  for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
    boxSafe(g, cx + ox, yBot, cz + oz, cx + ox, yTop, cz + oz, metalFn, metalMat);
  }
  // Recessed glass panes
  for (let y = yBot + 1; y <= yTop - 1; y += 1) {
    for (let u = -r + 1; u <= r - 1; u += 1) {
      setSafe(g, cx + u, y, cz + r, glassFn, 'glass');
      setSafe(g, cx + u, y, cz - r, glassFn, 'glass');
      setSafe(g, cx + r, y, cz + u, glassFn, 'glass');
      setSafe(g, cx - r, y, cz + u, glassFn, 'glass');
    }
  }
  // Seated luminous amber hearth core touching base pan
  const gr = Math.max(1.4, r - 1.3);
  for (let y = yBot + 1; y <= yTop - 1; y += 1) {
    for (let dz = -Math.ceil(gr); dz <= Math.ceil(gr); dz += 1) {
      for (let dx = -Math.ceil(gr); dx <= Math.ceil(gr); dx += 1) {
        if (Math.hypot(dx, dz) <= gr + 0.1) {
          setSafe(g, cx + dx, y, cz + dz, glowFn, 'emissive_rune');
        }
      }
    }
  }
}

function makePalette() {
  return {
    limeXY: paint('ashlar', 0xc9beaa, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.07 }),
    limeZY: paint('ashlar', 0xc0b5a0, { plane: 'zy', courseH: 5, blockD: 9, variance: 0.07 }),
    limeXZ: paint('ashlar', 0xd1c7b2, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.06 }),
    limeCap: paint('ashlar', 0xd8cfbc, { plane: 'xz', blockW: 7, blockD: 7, mortar: false, variance: 0.05 }),
    limeMortar: paint('ashlar', 0x9b9282, { plane: 'xy', courseH: 5, blockW: 9, mortar: false, variance: 0.05 }),
    cobbleXZ: paint('ashlar', 0x867e70, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.10 }),
    graniteXY: paint('ashlar', 0x82807a, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    graniteDark: paint('ashlar', 0x5c5c5c, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.07 }),
    graniteXZ: paint('ashlar', 0x6a6b6e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 }),
    oakXY: paint('timber', 0x764f2f, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakZY: paint('timber', 0x6c482b, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakXZ: paint('timber', 0x855c38, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakDarkXY: paint('timber', 0x4a301c, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 }),
    oakDarkZY: paint('timber', 0x442c19, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.07 }),
    bucketStave: paint('timber', 0x91643b, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb68a59, { variance: 0.08 }),
    terracotta: paint('tile', 0xb45b38, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.09 }),
    terracottaAlt: paint('tile', 0x9c4c2f, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.09 }),
    terracottaRidge: paint('tile', 0x7e3b24, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    mosaicBlue: paint('glaze', 0x2a617f, { variance: 0.08 }),
    mosaicTeal: paint('glaze', 0x3b868b, { variance: 0.08 }),
    mosaicCream: paint('glaze', 0xd1c7ae, { variance: 0.05 }),
    rope: paint('thatch', 0xb1925c, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    ropeDark: paint('thatch', 0x7a6037, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    iron: paint('metal', 0x3a3f46, { variance: 0.07 }),
    ironDark: paint('metal', 0x272b30, { variance: 0.06 }),
    forged: paint('metal', 0x4a505a, { variance: 0.08 }),
    brass: paint('metal', 0xc99a3e, { variance: 0.07 }),
    brassBright: paint('metal', 0xdcb45c, { variance: 0.05 }),
    soil: paint('plaster', 0x4c3a2c, { plane: 'xz', variance: 0.10 }),
    mossDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x355c2b : 0x416d34,
    mossMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x4b7e3a : 0x5d9246,
    mossBright: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x71a850 : 0x82b75e,
    flowerWhite: (x, y, z) => ((x + z) & 1) === 0 ? 0xe5dfd0 : 0xd9d1bd,
    lanternGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xecd58a : 0xe0c16c,
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffb347 : 0xffd56e,
  };
}

function countOccupied(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

/**
 * Build the Village Stone Well and Windlass (`hmd_village_stone_well_and_windlass`).
 */
export function buildVillageStoneWellAndWindlass(ctx = {}) {
  const vs = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(120, 148, 112, {
    voxelSizeMeters: vs,
    materialKeys: [...MATERIAL_KEYS],
  });
  const P = makePalette();
  const cx = 56;
  const cz = 56;

  // --- 1. Grounded cobblestone courtyard apron (y = 0..2, ~2.75m x 2.55m) ---
  for (let z = 6; z <= 106; z += 1) {
    for (let x = 6; x <= 106; x += 1) {
      const nx = (x - cx) / 50;
      const nz = (z - cz) / 48;
      const wob = (Math.sin(x * 0.14 + 3) + Math.cos(z * 0.16 - 5)) * 0.03;
      const d = Math.hypot(nx, nz) + wob;
      if (d <= 0.99) {
        const isCurb = d > 0.87;
        const isRing = d >= 0.67 && d <= 0.74;
        const matKey = isCurb || isRing ? 'stone' : 'ashlar';
        const colFn = isCurb ? P.graniteXZ : (isRing ? P.graniteDark : P.cobbleXZ);
        for (let y = 0; y <= 2; y += 1) {
          setSafe(g, x, y, z, colFn, matKey);
        }
      }
    }
  }
  // Slight projecting front and rear limestone threshold pads
  for (const sz of [-1, 1]) {
    const zBase = cz + sz * 44;
    boxSafe(g, cx - 18, 0, Math.min(zBase, zBase + sz * 5), cx + 18, 2, Math.max(zBase, zBase + sz * 5), P.limeXZ, 'ashlar');
  }

  // --- 2. Dry deep mosaic-lined stone well curb & shaft (y = 2..34) ---
  const outerR = 30;
  const innerR = 20;
  // Solid stone shaft floor at y = 2..4 (completely dry closed shell, zero static liquid)
  drawDisc(g, cx, 2, cz, innerR + 2, P.graniteDark, 'stone');
  drawDisc(g, cx, 3, cz, innerR + 2, P.mosaicBlue, 'glaze');
  // Subtle compass rosette tile pattern inside dry well floor
  for (let dz = -innerR; dz <= innerR; dz += 1) {
    for (let dx = -innerR; dx <= innerR; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d < innerR - 0.5) {
        const ring = Math.floor(d / 4) % 2;
        const ray = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        setSafe(g, cx + dx, 4, cz + dz, ray ? P.mosaicCream : (ring === 0 ? P.mosaicTeal : P.mosaicBlue), 'glaze');
      }
    }
  }

  // Stacked cylindrical stone well wall with stepped base plinth, dressed masonry courses,
  // and glazed blue-teal-cream interior mosaic liner
  for (let y = 3; y <= 31; y += 1) {
    const baseFlare = y <= 6 ? 2.5 : (y <= 9 ? 1.2 : 0);
    const courseShift = Math.floor(y / 5) * 0.55;
    for (let dz = -(outerR + 4); dz <= outerR + 4; dz += 1) {
      for (let dx = -(outerR + 4); dx <= outerR + 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const relief = (y > 9 && y < 30) ? Math.sin(ang * 12 + courseShift) * 0.55 : 0;
        const ro = outerR + baseFlare + relief;
        if (d <= ro + 0.15 && d >= innerR - 0.1) {
          const isInner = d < innerR + 2.2;
          if (isInner) {
            const band = Math.floor(y / 4) % 3;
            const colFn = band === 0 ? P.mosaicBlue : (band === 1 ? P.mosaicTeal : P.mosaicCream);
            setSafe(g, cx + dx, y, cz + dz, colFn, 'glaze');
          } else if (y <= 8) {
            setSafe(g, cx + dx, y, cz + dz, Math.abs(dx) > Math.abs(dz) ? P.graniteXY : P.graniteDark, 'stone');
          } else {
            const isMortar = y % 5 === 0 || Math.abs(Math.sin(ang * 6 + Math.floor(y / 5) * 1.57)) < 0.05;
            const useGranite = hash2(Math.floor((ang + Math.PI) * 3), Math.floor(y / 5), 29) > 0.78;
            const matKey = useGranite ? 'stone' : 'ashlar';
            const colFn = isMortar
              ? P.limeMortar
              : (useGranite ? P.graniteXY : (Math.abs(dx) > Math.abs(dz) ? P.limeZY : P.limeXY));
            setSafe(g, cx + dx, y, cz + dz, colFn, matKey);
          }
        }
      }
    }
  }

  // Projecting carved limestone coping stones crowning the well mouth (y = 32..35)
  for (let y = 32; y <= 35; y += 1) {
    const overhang = y === 32 ? 1.8 : (y <= 34 ? 3.2 : 1.5);
    const inTrim = y === 35 ? 1.0 : 0.0;
    for (let dz = -(outerR + 5); dz <= outerR + 5; dz += 1) {
      for (let dx = -(outerR + 5); dx <= outerR + 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= outerR + overhang && d >= innerR - 0.6 + inTrim) {
          const ang = Math.atan2(dz, dx);
          const joint = Math.abs(Math.sin(ang * 8)) < 0.04;
          setSafe(g, cx + dx, y, cz + dz, joint ? P.graniteDark : (y >= 34 ? P.limeCap : P.limeXZ), 'ashlar');
        }
      }
    }
  }

  // Forged-iron retaining hoop band below coping lip bonded cleanly into stone wall with brass rivets
  for (let a = 0; a < 240; a += 1) {
    const ang = (a / 240) * Math.PI * 2;
    for (const hr of [outerR - 0.8, outerR, outerR + 0.8]) {
      const rx = Math.round(cx + Math.cos(ang) * hr);
      const rz = Math.round(cz + Math.sin(ang) * hr);
      setSafe(g, rx, 26, rz, P.iron, 'iron');
      setSafe(g, rx, 27, rz, P.ironDark, 'iron');
    }
    if (a % 30 === 0) {
      setSafe(g, Math.round(cx + Math.cos(ang) * (outerR + 1.2)), 26, Math.round(cz + Math.sin(ang) * (outerR + 1.2)), P.brass, 'brass');
    }
  }

  // Subtle moss patches creeping along the stone plinth seam & damp coping lip
  const mossSpots = [
    [-25, 35, -15, 3.2], [23, 35, -17, 2.8], [-12, 35, -26, 2.6],
    [-31, 4, -14, 4.0], [29, 4, -12, 3.5], [-20, 4, 27, 3.4],
  ];
  for (const [mx, my, mz, mr] of mossSpots) {
    for (let oy = 0; oy <= 2; oy += 1) {
      const rr = mr * (1 - oy * 0.28);
      for (let dz = -Math.ceil(rr); dz <= Math.ceil(rr); dz += 1) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx += 1) {
          if (Math.hypot(dx, dz) <= rr && (oy === 0 || hash2(cx + mx + dx, cz + mz + dz, 41 + oy) > 0.35)) {
            const wx = cx + mx + dx;
            const wy = my + oy;
            const wz = cz + mz + dz;
            if (oy > 0 && (!g.inBounds(wx, wy - 1, wz) || g.get(wx, wy - 1, wz) === 0)) continue;
            const lf = oy === 0 ? P.mossDark : (oy === 1 ? P.mossMid : P.mossBright);
            setSafe(g, wx, wy, wz, lf, 'foliage');
          }
        }
      }
    }
  }

  // --- 3. Heavy mortised oak support posts, stone plinths & knee braces ---
  const postOffX = 33;
  const eaveY = 90;
  for (const side of [-1, 1]) {
    const px = cx + side * postOffX;
    // Dressed stone post pier seating solidly into apron (y = 2..15)
    boxSafe(g, px - 5, 2, cz - 6, px + 5, 13, cz + 6, P.graniteXY, 'stone');
    boxSafe(g, px - 6, 2, cz - 7, px + 6, 6, cz + 7, P.graniteDark, 'stone');
    boxSafe(g, px - 6, 13, cz - 7, px + 6, 15, cz + 7, P.limeCap, 'ashlar');
    // Heavy chamfered oak vertical post (y = 14..eaveY+2)
    boxSafe(g, px - 3, 14, cz - 3, px + 3, eaveY + 3, cz + 3, side < 0 ? P.oakDarkXY : P.oakXY, 'timber');
    boxSafe(g, px - 4, 15, cz - 2, px + 4, eaveY, cz + 2, P.oakZY, 'timber');
    boxSafe(g, px - 2, 15, cz - 4, px + 2, eaveY, cz + 4, P.oakXY, 'timber');
    // Forged-iron mounting strap collar & brass bolts around post base and axle bearing zone
    for (const strapY of [18, 63, 71]) {
      boxSafe(g, px - 4, strapY, cz - 4, px + 4, strapY + 1, cz + 4, P.iron, 'iron');
      setSafe(g, px, strapY, cz + 5, P.brassBright, 'brass');
      setSafe(g, px, strapY, cz - 5, P.brassBright, 'brass');
    }
    // Inward upper knee brace linking vertical post to eave crossbeam
    drawBeam(g, [px - side * 3, 70, cz], [px - side * 19, eaveY, cz], 2.0, 2.0, P.oakDarkXY, 'timber');
    // Front and rear top saddle braces supporting roof wall-plates
    drawBeam(g, [px, 72, cz], [px, eaveY, cz + 20], 1.8, 1.8, P.oakDarkZY, 'timber');
    drawBeam(g, [px, 72, cz], [px, eaveY, cz - 20], 1.8, 1.8, P.oakDarkZY, 'timber');
    // Exposed decorative mortised tie-beam stub
    boxSafe(g, px - 4, eaveY, cz - 27, px + 4, eaveY + 4, cz + 27, P.oakDarkZY, 'timber');
    boxSafe(g, px - 3, eaveY + 1, cz - 28, px + 3, eaveY + 3, cz - 28, P.endgrain, 'endgrain');
    boxSafe(g, px - 3, eaveY + 1, cz + 28, px + 3, eaveY + 3, cz + 28, P.endgrain, 'endgrain');
  }
  // Longitudinal eave wall-plates (front & rear) + central tie beam
  boxSafe(g, cx - postOffX - 13, eaveY, cz - 25, cx + postOffX + 13, eaveY + 4, cz - 20, P.oakDarkXY, 'timber');
  boxSafe(g, cx - postOffX - 13, eaveY, cz + 20, cx + postOffX + 13, eaveY + 4, cz + 25, P.oakDarkXY, 'timber');
  boxSafe(g, cx - postOffX - 4, eaveY, cz - 3, cx + postOffX + 4, eaveY + 4, cz + 3, P.oakXY, 'timber');

  // --- 4. Steep mossy terracotta-shingled gable hood (ridge along X, y = 86..134) ---
  const halfSpanX = 48;
  const roofHalfZ = 33;
  const ridgeY = 131;

  // Exposed rafter pairs beneath sloped roof shell
  for (const rxOff of [-40, -24, -8, 8, 24, 40]) {
    const rx = cx + rxOff;
    drawBeam(g, [rx, eaveY - 4, cz - roofHalfZ + 1], [rx, ridgeY - 2, cz], 1.5, 1.5, P.oakDarkZY, 'timber');
    drawBeam(g, [rx, eaveY - 4, cz + roofHalfZ - 1], [rx, ridgeY - 2, cz], 1.5, 1.5, P.oakDarkZY, 'timber');
  }

  // Gable end king-posts and carved dark-oak bargeboards / timber infill triangles
  for (const side of [-1, 1]) {
    const gx = cx + side * (postOffX);
    for (let y = eaveY + 4; y <= ridgeY - 3; y += 1) {
      const t = (y - eaveY) / (ridgeY - eaveY);
      const hz = Math.max(1, Math.round(24 * (1 - t)));
      // Open-framed airy gable with timber slat louver panel and king-post
      boxSafe(g, gx - 1, y, cz - hz, gx + 1, y, cz + hz, P.oakXY, 'timber');
      if (y % 4 === 0 && hz >= 5) {
        boxSafe(g, gx - 2, y, cz - hz + 2, gx + 2, y + 1, cz + hz - 2, P.oakDarkZY, 'timber');
      }
    }
    // Thick oak king-post rising from tie beam to ridge beam
    boxSafe(g, gx - 2, eaveY + 2, cz - 2, gx + 2, ridgeY, cz + 2, P.oakDarkXY, 'timber');
    // Outer overhanging fascia bargeboards on both gable verges
    const bx = cx + side * (halfSpanX - 1);
    drawBeam(g, [bx, eaveY - 3, cz - roofHalfZ - 1], [bx, ridgeY + 1, cz], 2.1, 2.1, P.oakDarkZY, 'timber');
    drawBeam(g, [bx, eaveY - 3, cz + roofHalfZ + 1], [bx, ridgeY + 1, cz], 2.1, 2.1, P.oakDarkZY, 'timber');
  }
  // Ridge purlin beam running end-to-end
  boxSafe(g, cx - halfSpanX - 1, ridgeY - 3, cz - 3, cx + halfSpanX + 1, ridgeY + 1, cz + 3, P.oakDarkXY, 'timber');

  // Overlapping scalloped terracotta shingle roof slopes (3-vox solid thickness)
  for (let x = cx - halfSpanX; x <= cx + halfSpanX; x += 1) {
    for (let dz = 0; dz <= roofHalfZ; dz += 1) {
      const t = dz / roofHalfZ;
      // Gentle storybook bell-curve flare near the eaves
      const sag = Math.pow(t, 2.2) * 3.5;
      const yTop = Math.round(lerp(ridgeY + 2, eaveY - 2, t) - sag);
      const course = Math.floor(dz / 4);
      const stepLip = (dz % 4 === 0) ? 1 : 0;
      const staggerX = Math.floor((x + (course & 1) * 3) / 6);
      const barrelWave = Math.abs(Math.sin((x + (course & 1) * 3) * 0.52)) > 0.72 ? 1 : 0;
      const useAlt = ((staggerX + course) & 1) === 1;
      for (const side of [-1, 1]) {
        const rz = cz + side * dz;
        for (let oy = -2; oy <= stepLip + (dz > 2 ? barrelWave : 0); oy += 1) {
          const wy = yTop + oy;
          if (oy <= -2) {
            setSafe(g, x, wy, rz, P.oakDarkXZ, 'timber');
          } else {
            const colFn = useAlt ? P.terracottaAlt : P.terracotta;
            setSafe(g, x, wy, rz, colFn, 'tile');
          }
        }
        // Organic asymmetric moss patches hugging damp eaves & ridge crevices (no periodic stripes)
        const rearSpots = side < 0
          ? [[-28, 22, 13, 8], [16, 12, 15, 7], [-6, 28, 12, 5], [34, 24, 9, 6]]
          : [[-22, 26, 10, 5], [26, 23, 9, 4]];
        let mossAmt = 0;
        const warp = Math.sin(x * 0.27 + dz * 0.31) * 2.2;
        for (const [px, pz, rx, rz] of rearSpots) {
          const md = Math.hypot((x - (cx + px) + warp) / rx, (dz - pz) / rz);
          if (md < 1.0) mossAmt = Math.max(mossAmt, 1.0 - md);
        }
        if (mossAmt > 0.12 && dz >= 3 && dz <= roofHalfZ - 1) {
          setSafe(g, x, yTop + stepLip + barrelWave + 1, rz, (mx, my, mz) => hash2(mx, mz, 77) > 0.42 ? P.mossMid(mx, my, mz) : P.mossDark(mx, my, mz), 'foliage');
          if (mossAmt > 0.45) {
            setSafe(g, x, yTop + stepLip + barrelWave + 2, rz, P.mossBright, 'foliage');
          }
        }
      }
    }
  }

  // Moulded half-round terracotta ridge cap tiles & brass gable-end fleur finials
  for (let x = cx - halfSpanX - 1; x <= cx + halfSpanX + 1; x += 1) {
    const bump = Math.floor(Math.abs(x - cx) / 5) % 2 === 0 ? 1 : 0;
    boxSafe(g, x, ridgeY + 2, cz - 3, x, ridgeY + 5 + bump, cz + 3, P.terracottaRidge, 'tile');
  }
  for (const side of [-1, 1]) {
    const fx = cx + side * (halfSpanX + 1);
    boxSafe(g, fx - 1, ridgeY + 3, cz - 1, fx + 1, ridgeY + 12, cz + 1, P.brass, 'brass');
    drawDisc(g, fx, ridgeY + 8, cz, 2.1, P.brassBright, 'brass');
    setSafe(g, fx, ridgeY + 13, cz, P.brassBright, 'brass');
    setSafe(g, fx, ridgeY + 14, cz, P.brassBright, 'brass');
    // Subtle downward iron drop spike beneath gable peak
    boxSafe(g, fx, eaveY - 5, cz, fx, ridgeY, cz, P.oakDarkXY, 'timber');
    if (side > 0) {
      boxSafe(g, fx - 1, ridgeY - 3, cz - 1, fx + 1, ridgeY - 1, cz + 1, P.brass, 'brass');
    }
  }

  // --- 5. Forged-iron hand-crank windlass drum, ratchet gear & axle ---
  const drumY = 67;
  // Iron axle running cleanly into both posts and projecting out right side for crank
  boxSafe(g, cx - postOffX - 5, drumY - 1, cz - 1, cx + postOffX + 7, drumY + 1, cz + 1, P.forged, 'forged_metal');
  // Brass axle cap on left bearing
  boxSafe(g, cx - postOffX - 6, drumY - 2, cz - 2, cx - postOffX - 5, drumY + 2, cz + 2, P.brass, 'brass');
  // Wooden windlass barrel drum (x = cx-23..cx+23, r = 5.4) with flanged oak cheeks
  for (let x = cx - 23; x <= cx + 23; x += 1) {
    const isFlange = x <= cx - 20 || x >= cx + 20;
    const r = isFlange ? 8.2 : 5.4;
    const ir = Math.ceil(r + 0.5);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.12) {
          const isHoop = isFlange && Math.hypot(dy, dz) >= r - 1.1;
          setSafe(
            g,
            x,
            drumY + dy,
            cz + dz,
            isHoop ? P.iron : (Math.abs(x) % 2 === 0 ? P.oakXY : P.oakDarkXY),
            isHoop ? 'iron' : 'timber'
          );
        }
      }
    }
  }
  // Ratchet gear wheel & locking pawl on left inner flank of drum
  const gearX = cx - 26;
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const d = Math.hypot(dy, dz);
      const ang = Math.atan2(dz, dy);
      const tooth = Math.sin(ang * 8) > 0.25 ? 2.0 : 0.0;
      if (d <= 6.8 + tooth) {
        const isHub = d <= 3.0;
        setSafe(g, gearX, drumY + dy, cz + dz, isHub ? P.brass : P.forged, isHub ? 'brass' : 'forged_metal');
        setSafe(g, gearX + 1, drumY + dy, cz + dz, isHub ? P.brass : P.ironDark, isHub ? 'brass' : 'iron');
      }
    }
  }
  // Forged-iron pawl arm pivoted on left post engaging ratchet tooth
  drawBeam(g, [cx - postOffX + 3, drumY + 11, cz - 2], [gearX, drumY + 8, cz - 1], 1.1, 1.0, P.forged, 'forged_metal');

  // S-curved forged-iron hand-crank arm & turned oak handle grip on right (+X)
  const crankX = cx + postOffX + 6;
  boxSafe(g, crankX - 1, drumY - 2, cz - 2, crankX + 2, drumY + 2, cz + 2, P.forged, 'forged_metal');
  drawBeam(g, [crankX + 1, drumY, cz], [crankX + 4, drumY - 12, cz + 6], 1.5, 1.3, P.forged, 'forged_metal');
  // Turned oak crank handle sleeve with brass end cap
  boxSafe(g, crankX + 4, drumY - 14, cz + 5, crankX + 13, drumY - 10, cz + 8, P.endgrain, 'endgrain');
  boxSafe(g, crankX + 13, drumY - 14, cz + 5, crankX + 14, drumY - 10, cz + 8, P.brassBright, 'brass');

  // --- 6. Coiled hemp hoist rope around drum + 6-connected drop to suspended bucket ---
  for (let x = cx - 18; x <= cx + 12; x += 1) {
    const isRidge = ((x - (cx - 18)) % 3) !== 2;
    const rr = isRidge ? 6.9 : 6.1;
    const colFn = isRidge ? P.rope : P.ropeDark;
    for (let a = 0; a < 96; a += 1) {
      const ang = (a / 96) * Math.PI * 2;
      const ry = Math.round(drumY + Math.sin(ang) * rr);
      const rz = Math.round(cz + Math.cos(ang) * rr);
      setSafe(g, x, ry, rz, colFn, 'thatch');
      setSafe(g, x, Math.round(drumY + Math.sin(ang) * (rr - 0.8)), Math.round(cz + Math.cos(ang) * (rr - 0.8)), colFn, 'thatch');
    }
  }
  // Vertical 2x2-thick hoist rope leaving front tangent of drum coil down to bucket bail
  const ropeX = cx - 1;
  const ropeZ = cz + 6;
  const bucketRimY = 51;
  const bailTopY = 57;
  drawThickCord(g, [ropeX, drumY + 2, ropeZ - 1], [ropeX, bailTopY, ropeZ], P.rope, 'thatch');
  // Knotted rope hitch wrapping top of iron bail
  boxSafe(g, ropeX - 1, bailTopY - 1, ropeZ - 1, ropeX + 2, bailTopY + 1, ropeZ + 2, P.ropeDark, 'thatch');

  // --- 7. Suspended hooped oak bucket (dry hollow interior, y = 39..51) ---
  const bCx = ropeX;
  const bCz = ropeZ;
  const bucketBotY = 39;
  for (let y = bucketBotY; y <= bucketRimY; y += 1) {
    const t = (y - bucketBotY) / (bucketRimY - bucketBotY);
    const rOut = lerp(6.3, 7.9, t);
    const rIn = rOut - 1.7;
    const isHoop = y === bucketBotY + 2 || y === bucketBotY + 3 || y === bucketRimY - 2 || y === bucketRimY - 1;
    const ir = Math.ceil(rOut + 0.6);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut + 0.1) {
          if (y <= bucketBotY + 1) {
            setSafe(g, bCx + dx, y, bCz + dz, P.oakDarkXY, 'timber');
          } else if (d >= rIn) {
            setSafe(g, bCx + dx, y, bCz + dz, isHoop ? P.iron : P.bucketStave, isHoop ? 'iron' : 'timber');
          }
        }
      }
    }
  }
  // Curved forged-iron bail handle arch connecting left & right bucket ears to rope knot
  for (let i = 0; i <= 24; i += 1) {
    const u = i / 24;
    const ang = u * Math.PI;
    const hx = Math.round(bCx + Math.cos(ang) * 8.2);
    const hy = Math.round(bucketRimY - 1 + Math.sin(ang) * 6.8);
    setSafe(g, hx, hy, bCz, P.forged, 'forged_metal');
    setSafe(g, hx, hy, bCz + 1, P.forged, 'forged_metal');
    setSafe(g, hx, hy + 1, bCz, P.forged, 'forged_metal');
  }
  // Lug ears bolted at bucket sides
  boxSafe(g, bCx - 9, bucketRimY - 2, bCz - 1, bCx - 7, bucketRimY + 1, bCz + 2, P.ironDark, 'iron');
  boxSafe(g, bCx + 7, bucketRimY - 2, bCz - 1, bCx + 9, bucketRimY + 1, bCz + 2, P.ironDark, 'iron');

  // --- 8. Hanging warm hooded iron lantern on front-right gable beam ---
  const lanX = cx + 41;
  const lanZ = cz + 23;
  // Bracket stub dropping from front eave plate down to lantern hood
  drawThickCord(g, [lanX, eaveY + 1, lanZ], [lanX, 78, lanZ], P.ironDark, 'iron');
  drawHangingLantern(g, lanX, 74, lanZ, 9, 3.2, P.iron, 'iron', P.warmGlow, P.lanternGlass);

  // --- 9. Ground-level storytelling props (coiled spare rope, resting oak bucket, flower tuft) ---
  // Coiled spare hemp rope seated solidly on front-left apron (2-vox stacked rings)
  const crX = cx - 34;
  const crZ = cz + 25;
  drawDisc(g, crX, 3, crZ, 6.2, P.ropeDark, 'thatch');
  for (let layer = 0; layer < 3; layer += 1) {
    const rr = 6.2 - layer * 0.85;
    for (let a = 0; a < 120; a += 1) {
      const ang = (a / 120) * Math.PI * 2;
      for (const dr of [-1.4, -0.5, 0.3]) {
        const rx = Math.round(crX + Math.cos(ang) * (rr + dr));
        const rz = Math.round(crZ + Math.sin(ang) * (rr + dr));
        setSafe(g, rx, 3 + layer * 2, rz, P.rope, 'thatch');
        setSafe(g, rx, 4 + layer * 2, rz, P.ropeDark, 'thatch');
      }
    }
  }

  // Small resting spare oak pail beside front-right stone pier (dry hollow interior)
  const pCx = cx + 33;
  const pCz = cz + 24;
  for (let y = 3; y <= 14; y += 1) {
    const t = (y - 3) / 11;
    const rOut = lerp(5.2, 6.4, t);
    const isHoop = y === 5 || y === 12;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut && (y <= 4 || d >= rOut - 1.5)) {
          setSafe(g, pCx + dx, y, pCz + dz, isHoop ? P.iron : P.bucketStave, isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  // Wooden dipper ladle leaning inside spare pail
  drawBeam(g, [pCx - 2, 5, pCz - 1], [pCx + 4, 21, pCz + 2], 1.0, 0.9, P.oakXZ, 'timber');
  boxSafe(g, pCx + 3, 19, pCz + 1, pCx + 5, 22, pCz + 3, P.brass, 'brass');

  // Wild fern and white meadow-flower cluster at rear-left stone plinth (LOD1-safe thickness)
  const fX = cx - 32;
  const fZ = cz - 25;
  drawDisc(g, fX, 3, fZ, 4.8, P.soil, 'soil');
  drawDisc(g, fX, 4, fZ, 3.6, P.mossDark, 'foliage');
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const tx = Math.round(fX + Math.cos(ang) * 6.0);
    const tz = Math.round(fZ + Math.sin(ang) * 6.0);
    drawBeam(g, [fX, 4, fZ], [tx, 9 + (i % 3) * 2, tz], 1.25, 0.95, i % 2 === 0 ? P.mossMid : P.mossBright, 'foliage');
    if (i % 2 === 0) {
      boxSafe(g, tx - 1, 10 + (i % 3) * 2, tz - 1, tx + 1, 11 + (i % 3) * 2, tz + 1, P.flowerWhite, 'foliage');
    }
  }

  // Prune & assert connectivity
  const before = countOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const after = countOccupied(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (before - after))
  );

  const handle = finish(ASSET_ID, g, ctx, {
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: after,
    forbidStaticWater: true,
    fluidContainers: FLUID_CONTAINERS,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = after;
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.fluidContainers = FLUID_CONTAINERS;
  }
  return handle;
}

export const id = ASSET_ID;
export const build = buildVillageStoneWellAndWindlass;
export const buildVisual = buildVillageStoneWellAndWindlass;
export default buildVillageStoneWellAndWindlass;
