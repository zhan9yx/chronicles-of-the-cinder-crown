/**
 * @file src/content/packs/buildings_rural/homestead_and_defenses/hmd_homestead_beehive_herb_pergola.js
 * Pure-JS micro-voxel sculptor (`vs = 0.025m`, ~3.8m x 2.8m x 2.9m):
 * Warm sunlit homestead timber-lattice garden pergola draped with flowering climbing
 * emerald and lavender vines, pair of woven golden-straw skep beehives on cedar shelves
 * with honey jars & brass smoker, footed terracotta herb boxes bursting with rosemary,
 * basil & lavender, hanging warm garden lantern, and a dry hooped oak rain-barrel
 * (`forbidStaticWater: true`, `fluidContainers` `initialMass: 0`).
 *
 * Zero Three.js imports, zero static liquid fills, zero fallback solids,
 * strictly 6-connected and grounded at y === 0 (`rawPruned === 0`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'hmd_homestead_beehive_herb_pergola';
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
    id: 'rain_barrel_oak_shell',
    kind: 'open_hooped_barrel',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 218.4,
    rimY: 0.95,
    material: 'timber',
  }),
]);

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

function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 1.8));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cur = [
      Math.round(p0[0] + dx * t + bendX * bow),
      Math.round(p0[1] + dy * t + bendY * bow),
      Math.round(p0[2] + dz * t + bendZ * bow),
    ];
    const r = lerp(r0, r1, t);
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
    prev = cur;
  }
}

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

function makePalette() {
  return {
    limeXZ: paint('ashlar', 0xcfc5ae, { plane: 'xz', blockW: 12, blockD: 12, variance: 0.06 }),
    limeXY: paint('ashlar', 0xc8bda6, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.06 }),
    cobbleXZ: paint('ashlar', 0x9b907d, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.08 }),
    graniteXZ: paint('ashlar', 0x7b7870, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 }),
    graniteDark: paint('ashlar', 0x5c5a55, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.08 }),
    cedarXY: paint('timber', 0x9a643d, { plane: 'xy', plankW: 3, plankLen: 22, variance: 0.08 }),
    cedarZY: paint('timber', 0x8e5b37, { plane: 'zy', plankW: 3, plankLen: 22, variance: 0.08 }),
    cedarXZ: paint('timber', 0xa87046, { plane: 'xz', plankW: 3, plankLen: 22, variance: 0.07 }),
    cedarDark: paint('timber', 0x674025, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    oakBarrel: paint('timber', 0x7b5130, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    vineWood: paint('timber', 0x563c24, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.08 }),
    endgrain: paint('endgrain', 0xc19360, { variance: 0.07 }),
    skepGold: paint('thatch', 0xd6a644, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.08 }),
    skepWarm: paint('thatch', 0xb6842c, { plane: 'xy', courseH: 2, blockW: 5, variance: 0.09 }),
    skepDark: paint('thatch', 0x6e4e1e, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.07 }),
    terracotta: paint('tile', 0xb9613e, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    terracottaDark: paint('tile', 0x8f462a, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.07 }),
    honeyJar: paint('glaze', 0xd49635, { variance: 0.07 }),
    honeyDark: paint('glaze', 0x9e6320, { variance: 0.07 }),
    ceramicCream: paint('glaze', 0xd8d0ba, { variance: 0.05 }),
    soil: paint('plaster', 0x4b3829, { plane: 'xz', variance: 0.10 }),
    iron: paint('metal', 0x3b4047, { variance: 0.07 }),
    forged: paint('metal', 0x4e5560, { variance: 0.08 }),
    brass: paint('metal', 0xc99a3e, { variance: 0.06 }),
    brassBright: paint('metal', 0xdcb65d, { variance: 0.05 }),
    emeraldDark: (x, y, z) => ((((x >> 1) * 3 + (y >> 1) * 5 + (z >> 1) * 7) & 1) === 0 ? 0x285b33 : 0x336e3d),
    emeraldMid: (x, y, z) => ((((x >> 1) * 5 + (y >> 1) * 3 + (z >> 1) * 11) & 1) === 0 ? 0x3e8244 : 0x4d944e),
    emeraldBright: (x, y, z) => ((((x >> 1) + (y >> 1) + (z >> 1)) & 1) === 0 ? 0x64ad57 : 0x76ba64),
    lavenderDeep: (x, y, z) => ((((x >> 1) + (z >> 1)) & 1) === 0 ? 0x7352a1 : 0x8462b3),
    lavenderLight: (x, y, z) => ((((x >> 1) + (y >> 1) + (z >> 1)) & 1) === 0 ? 0x9c7ed0 : 0xae92db),
    warmGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffb347 : 0xffd56e,
    lanternGlass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xecd58b : 0xdfc16a,
  };
}

/**
 * Rounded garden flagstone terrace pad with low cobble curb.
 */
function drawGardenPad(g, x0, z0, x1, z1, P) {
  const cornerR = 8;
  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const ix = Math.max(x0 + cornerR, Math.min(x1 - cornerR, x));
      const iz = Math.max(z0 + cornerR, Math.min(z1 - cornerR, z));
      const cd = Math.hypot(x - ix, z - iz);
      if (cd > cornerR + 0.25) continue;
      const edge = Math.min(x - x0, x1 - x, z - z0, z1 - z);
      const isCurb = edge < 4 || cd > cornerR - 3.6;
      for (let y = 0; y <= 2; y += 1) {
        setSafe(g, x, y, z, isCurb ? P.graniteXZ : ((hash2(Math.floor(x / 8), Math.floor(z / 8), 11) > 0.62) ? P.limeXZ : P.cobbleXZ), isCurb ? 'stone' : 'ashlar');
      }
    }
  }
}

/**
 * Iconic dome-shaped woven golden-straw skep beehive with horizontal coil ridges,
 * dark arched bee entrance & landing shelf, grounded squarely at `yBase`.
 */
function drawSkepBeehive(g, cx, yBase, cz, maxR, height, P) {
  // Base woven mat ring & cedar landing board protruding forward (+Z)
  drawDisc(g, cx, yBase, cz, maxR + 0.8, P.skepDark, 'thatch');
  boxSafe(g, cx - 5, yBase, cz + maxR - 2, cx + 5, yBase + 1, cz + maxR + 4, P.cedarXZ, 'timber');
  for (let dy = 1; dy <= height; dy += 1) {
    const t = dy / height;
    // Classic rounded beehive dome tapering smoothly to a rounded crown cap
    const rawR = t < 0.2
      ? maxR * lerp(0.92, 1.0, t / 0.2)
      : maxR * Math.pow(Math.max(0, 1 - Math.pow((t - 0.18) / 0.82, 1.72)), 0.72);
    const r = Math.max(2.2, rawR);
    // Horizontal woven straw coil ridge every 3 voxels catching AO crisply
    const coilMod = dy % 3;
    const ridgeR = r + (coilMod === 1 ? 0.65 : (coilMod === 2 ? 0.25 : -0.35));
    const colFn = coilMod === 0 ? P.skepWarm : P.skepGold;
    const ir = Math.ceil(ridgeR + 0.6);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= ridgeR + 0.12) {
          // Slight hollow recess right inside front arched bee doorway
          const inDoor = dy >= 1 && dy <= 5 && Math.abs(dx) <= 2 && dz >= maxR - 5 && Math.abs(dx) + (dy - 1) * 0.55 <= 2.6;
          if (inDoor && dz >= maxR - 2) {
            setSafe(g, cx + dx, yBase + dy, cz + dz, P.skepDark, 'thatch');
          } else {
            setSafe(g, cx + dx, yBase + dy, cz + dz, colFn, 'thatch');
          }
        }
      }
    }
  }
  // Braided golden top crown knot seated firmly onto dome top
  drawDisc(g, cx, yBase + height, cz, 2.8, P.skepWarm, 'thatch');
  drawDisc(g, cx, yBase + height + 1, cz, 2.2, P.skepWarm, 'thatch');
  boxSafe(g, cx - 1, yBase + height + 2, cz - 1, cx + 1, yBase + height + 3, cz + 1, P.skepGold, 'thatch');
  // Dark arched entrance recess (carve outer 2 vox deep into dark straw plug for high contrast)
  g.clearBox(cx - 2, yBase + 1, cz + maxR - 2, cx + 2, yBase + 4, cz + maxR + 2);
  boxSafe(g, cx - 2, yBase + 1, cz + maxR - 4, cx + 2, yBase + 4, cz + maxR - 3, P.skepDark, 'thatch');
  boxSafe(g, cx - 1, yBase + 5, cz + maxR - 2, cx + 1, yBase + 5, cz + maxR, P.skepWarm, 'thatch');
}

/**
 * Footed terracotta herb trough box filled with dark soil & lush rosemary/basil/lavender sprigs.
 */
function drawHerbBox(g, x0, z0, x1, z1, yBase, P, opts = {}) {
  const h = opts.height ?? 14;
  // Four low terracotta corner feet
  for (const fx of [x0 + 1, x1 - 3]) {
    for (const fz of [z0 + 1, z1 - 3]) {
      boxSafe(g, fx, yBase, fz, fx + 2, yBase + 2, fz + 2, P.terracottaDark, 'tile');
    }
  }
  // Flared terracotta planter walls & thick rolled rim
  boxSafe(g, x0, yBase + 3, z0, x1, yBase + h - 2, z1, P.terracotta, 'tile');
  boxSafe(g, x0 - 1, yBase + h - 2, z0 - 1, x1 + 1, yBase + h, z1 + 1, P.terracottaDark, 'tile');
  // Dark recessed decorative panel stripes along long walls
  const alongX = (x1 - x0) >= (z1 - z0);
  if (alongX) {
    boxSafe(g, x0 + 4, yBase + 6, z0, x1 - 4, yBase + h - 5, z0, P.terracottaDark, 'tile');
    boxSafe(g, x0 + 4, yBase + 6, z1, x1 - 4, yBase + h - 5, z1, P.terracottaDark, 'tile');
  } else {
    boxSafe(g, x0, yBase + 6, z0 + 4, x0, yBase + h - 5, z1 - 4, P.terracottaDark, 'tile');
    boxSafe(g, x1, yBase + 6, z0 + 4, x1, yBase + h - 5, z1 - 4, P.terracottaDark, 'tile');
  }
  // Rich dark garden soil mound filling trough
  boxSafe(g, x0 + 2, yBase + h - 2, z0 + 2, x1 - 2, yBase + h + 1, z1 - 2, P.soil, 'soil');
  // Plant herbs across top (all 2-vox clustered foliage so LOD1 keeps lushness!)
  const count = opts.count ?? 6;
  const seed = opts.seed ?? 13;
  for (let i = 0; i < count; i += 1) {
    const u = (i + 0.5) / count;
    const hx = alongX ? Math.round(lerp(x0 + 5, x1 - 5, u)) : Math.round((x0 + x1) * 0.5 + (hash2(i, seed, 3) - 0.5) * 6);
    const hz = alongX ? Math.round((z0 + z1) * 0.5 + (hash2(seed, i, 7) - 0.5) * 6) : Math.round(lerp(z0 + 5, z1 - 5, u));
    const stemH = 9 + Math.round(hash2(i, seed, 19) * 8);
    const hasLavender = opts.lavender && (i % 2 === 0);
    // Bushy leaf base clump
    for (let oy = 0; oy <= 3; oy += 1) {
      drawDisc(g, hx, yBase + h + 1 + oy, hz, 3.6 - oy * 0.5, oy === 0 ? P.emeraldDark : P.emeraldMid, 'foliage');
    }
    // Spreading upright sprigs (LOD1-safe thickness so zero floating tips)
    const sprigs = hasLavender ? 3 : 4;
    for (let s = 0; s < sprigs; s += 1) {
      const a = (s / sprigs) * Math.PI * 2 + i * 0.9;
      const tx = Math.round(hx + Math.cos(a) * 4.2);
      const tz = Math.round(hz + Math.sin(a) * 4.2);
      const ty = yBase + h + stemH + (s === 0 ? 3 : 0);
      drawBeam(g, [hx, yBase + h + 2, hz], [tx, ty, tz], 1.25, 0.95, P.emeraldMid, 'foliage');
      if (hasLavender) {
        drawBeam(g, [tx, ty - 4, tz], [tx, ty + 3, tz], 1.35, 1.05, s % 2 === 0 ? P.lavenderDeep : P.lavenderLight, 'foliage');
      } else {
        drawDisc(g, tx, ty, tz, 2.0, P.emeraldBright, 'foliage');
        drawDisc(g, tx, ty + 1, tz, 1.3, P.emeraldBright, 'foliage');
      }
    }
  }
}

/**
 * Lush vine cluster blob strictly 6-connected to anchor coordinate.
 */
function drawVineCluster(g, cx, cy, cz, rx, ry, rz, P, bloomChance = 0.28, seed = 5) {
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d = Math.hypot(dx / rx, dy / ry, dz / rz);
        const h = hash2(((cx + dx) >> 1) * 3, ((cz + dz) >> 1) * 5 + ((cy + dy) >> 1) * 7, seed);
        const wave = Math.sin((cx + dx) * 0.45 + seed) * Math.cos((cz + dz) * 0.45 - seed) * 0.06;
        const shellR = 0.94 + wave;
        if (d <= shellR) {
          const isBloom = dy >= -0.2 && d > 0.50 && h > (1 - bloomChance);
          const colFn = isBloom
            ? (h > 0.86 ? P.lavenderLight : P.lavenderDeep)
            : (dy > 0.3 ? P.emeraldBright : (dy < -0.5 ? P.emeraldDark : P.emeraldMid));
          setSafe(g, cx + dx, cy + dy, cz + dz, colFn, 'foliage');
        }
      }
    }
  }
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
 * Build the Homestead Beehive Herb Pergola (`hmd_homestead_beehive_herb_pergola`).
 */
export function buildHomesteadBeehiveHerbPergola(ctx = {}) {
  const vs = VOXEL_SIZE_METERS;
  const g = new VoxelCraftGrid(164, 124, 124, {
    voxelSizeMeters: vs,
    materialKeys: [...MATERIAL_KEYS],
  });
  const P = makePalette();
  const cx = 82;
  const cz = 62;

  // --- 1. Grounded sunlit garden flagstone terrace pad (y = 0..2, ~3.75m x 2.75m) ---
  drawGardenPad(g, 8, 7, 156, 117, P);

  // --- 2. Four sturdy cedar pergola posts on dressed limestone footing piers ---
  const pX = 60;
  const pZ = 40;
  const beamY = 92;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * pX;
      const pz = cz + sz * pZ;
      // Stepped limestone post footing seated solidly into garden pad
      boxSafe(g, px - 5, 2, pz - 5, px + 5, 6, pz + 5, P.graniteDark, 'stone');
      boxSafe(g, px - 4, 7, pz - 4, px + 4, 11, pz + 4, P.limeXY, 'ashlar');
      boxSafe(g, px - 5, 11, pz - 5, px + 5, 12, pz + 5, P.limeXZ, 'ashlar');
      // Heavy cedar corner post (y = 12..beamY+5)
      boxSafe(g, px - 3, 12, pz - 3, px + 3, beamY + 5, pz + 3, sx < 0 ? P.cedarDark : P.cedarXY, 'timber');
      // Iron post-foot collar strap
      boxSafe(g, px - 4, 15, pz - 4, px + 4, 16, pz + 4, P.iron, 'iron');
      setSafe(g, px, 15, pz + sz * 4, P.brass, 'brass');
      // Diagonal wind braces linking posts cleanly to both overhead header directions
      drawBeam(g, [px, 70, pz], [px - sx * 19, beamY + 1, pz], 1.7, 1.7, P.cedarDark, 'timber');
      drawBeam(g, [px, 72, pz], [px, beamY + 1, pz - sz * 16], 1.7, 1.7, P.cedarDark, 'timber');
    }
  }

  // Twin heavy longitudinal header beams (front & rear, with notched projecting tails)
  for (const sz of [-1, 1]) {
    const hz = cz + sz * pZ;
    boxSafe(g, cx - pX - 11, beamY, hz - 3, cx + pX + 11, beamY + 5, hz + 3, P.cedarXY, 'timber');
    boxSafe(g, cx - pX - 12, beamY + 1, hz - 2, cx - pX - 12, beamY + 4, hz + 2, P.endgrain, 'endgrain');
    boxSafe(g, cx + pX + 12, beamY + 1, hz - 2, cx + pX + 12, beamY + 4, hz + 2, P.endgrain, 'endgrain');
  }

  // Cross-rafters running along Z with scalloped curved projecting pergola tails
  for (let rx = cx - pX - 4; rx <= cx + pX + 4; rx += 16) {
    boxSafe(g, rx - 2, beamY + 5, cz - pZ - 11, rx + 2, beamY + 9, cz + pZ + 11, P.cedarZY, 'timber');
    // Decorative tapered tail bevels
    for (const sz of [-1, 1]) {
      boxSafe(g, rx - 2, beamY + 7, cz + sz * (pZ + 12), rx + 2, beamY + 9, cz + sz * (pZ + 13), P.endgrain, 'endgrain');
    }
  }
  // Upper open sunlit timber-lattice purlin slats (2x2 vox for LOD1 survival!)
  for (let rz = cz - pZ - 6; rz <= cz + pZ + 6; rz += 12) {
    boxSafe(g, cx - pX - 10, beamY + 10, rz - 1, cx + pX + 10, beamY + 11, rz + 1, P.cedarXZ, 'timber');
  }

  // --- 3. Side & rear timber-lattice trellis panels (2x2 slat strips) ---
  // Left (-X) framed diamond/grid garden trellis panel
  const lx = cx - pX;
  boxSafe(g, lx - 1, 18, cz - pZ + 3, lx + 1, 21, cz + pZ - 3, P.cedarDark, 'timber');
  boxSafe(g, lx - 1, 72, cz - pZ + 3, lx + 1, 75, cz + pZ - 3, P.cedarDark, 'timber');
  for (let z = cz - pZ + 9; z <= cz + pZ - 9; z += 11) {
    boxSafe(g, lx - 1, 21, z - 1, lx + 1, 72, z + 1, P.cedarZY, 'timber');
  }
  for (let y = 28; y <= 66; y += 11) {
    boxSafe(g, lx - 1, y - 1, cz - pZ + 3, lx + 1, y + 1, cz + pZ - 3, P.cedarZY, 'timber');
  }
  // Rear (-Z) partial lattice backing framing the apiary shelf
  const rzWall = cz - pZ;
  boxSafe(g, cx - pX + 3, 20, rzWall - 1, cx + pX - 3, 23, rzWall + 1, P.cedarDark, 'timber');
  boxSafe(g, cx - pX + 3, 74, rzWall - 1, cx + pX - 3, 77, rzWall + 1, P.cedarDark, 'timber');
  for (let x = cx - pX + 12; x <= cx + pX - 12; x += 14) {
    boxSafe(g, x - 1, 23, rzWall - 1, x + 1, 74, rzWall + 1, P.cedarXY, 'timber');
  }
  for (let y = 32; y <= 66; y += 12) {
    boxSafe(g, cx - pX + 3, y - 1, rzWall - 1, cx + pX - 3, y + 1, rzWall + 1, P.cedarXY, 'timber');
  }

  // --- 4. Two-tier cedar apiary shelf + pair of woven golden-straw skep beehives ---
  const shX0 = cx - 40;
  const shX1 = cx + 22;
  const shZ0 = cz - 36;
  const shZ1 = cz - 8;
  // Four sturdy cedar shelf legs grounded at y = 2
  for (const fx of [shX0 + 2, shX0 + 30, shX1 - 3]) {
    for (const fz of [shZ0 + 2, shZ1 - 2]) {
      boxSafe(g, fx - 1, 2, fz - 1, fx + 1, 36, fz + 1, P.cedarDark, 'timber');
    }
  }
  // Lower storage shelf plank deck (y = 14..16)
  boxSafe(g, shX0, 14, shZ0, shX1, 16, shZ1, P.cedarXZ, 'timber');
  // Upper apiary skep display deck (y = 35..38)
  boxSafe(g, shX0 - 2, 35, shZ0 - 2, shX1 + 2, 38, shZ1 + 2, P.cedarXZ, 'timber');
  // Sloped cedar shingle drip-hood awning sheltering the beehives from rain!
  for (let dz = 0; dz <= 32; dz += 1) {
    const sy = Math.round(lerp(75, 68, dz / 32));
    boxSafe(g, shX0 - 4, sy, shZ0 - 3 + dz, shX1 + 4, sy + 1, shZ0 - 3 + dz, dz % 4 === 0 ? P.cedarDark : P.cedarXZ, 'timber');
  }
  // Vertical cedar hood support uprights tying awning squarely into shelf deck
  boxSafe(g, shX0, 38, shZ0 + 1, shX0 + 2, 74, shZ0 + 3, P.cedarDark, 'timber');
  boxSafe(g, shX1 - 2, 38, shZ0 + 1, shX1, 74, shZ0 + 3, P.cedarDark, 'timber');
  boxSafe(g, shX0, 38, shZ1 - 2, shX0 + 2, 69, shZ1, P.cedarDark, 'timber');
  boxSafe(g, shX1 - 2, 38, shZ1 - 2, shX1, 69, shZ1, P.cedarDark, 'timber');

  // Pair of golden woven straw skep beehives resting squarely on upper cedar shelf (y = 39)
  drawSkepBeehive(g, shX0 + 15, 39, shZ0 + 14, 12.2, 24, P);
  drawSkepBeehive(g, shX1 - 15, 39, shZ0 + 15, 10.6, 20, P);

  // Lower shelf beekeeping craft props: brass smoker can & glazed amber honey jars!
  const smX = shX0 + 11;
  const smZ = shZ0 + 15;
  for (let y = 17; y <= 27; y += 1) {
    drawDisc(g, smX, y, smZ, y >= 25 ? lerp(4.2, 1.8, (y - 25) / 2) : 4.2, y === 21 ? P.iron : P.brass, y === 21 ? 'iron' : 'brass');
  }
  // Smoker bellows leather/wood side paddle
  boxSafe(g, smX + 4, 18, smZ - 2, smX + 7, 25, smZ + 2, P.cedarDark, 'timber');
  // Trio of glazed golden honey jars with cream wax-sealed lids
  for (const [jx, jz, jh] of [[shX0 + 29, shZ0 + 13, 8], [shX0 + 40, shZ0 + 16, 7], [shX0 + 49, shZ0 + 12, 9]]) {
    for (let y = 17; y <= 17 + jh; y += 1) {
      const rr = y === 17 + jh ? 2.4 : (y === 17 + jh - 1 ? 1.8 : 3.2);
      drawDisc(g, jx, y, jz, rr, y >= 17 + jh - 1 ? P.ceramicCream : (y % 3 === 0 ? P.honeyDark : P.honeyJar), 'glaze');
    }
  }

  // --- 5. Footed terracotta herb boxes bursting with rosemary, basil & lavender ---
  // Long front-left herb trough box flanking garden entry
  drawHerbBox(g, cx - 54, cz + 21, cx - 8, cz + 38, 3, P, { height: 13, count: 5, lavender: true, seed: 23 });
  // Companion side-left terracotta planter tucked inside lattice
  drawHerbBox(g, cx - 55, cz - 18, cx - 40, cz + 14, 3, P, { height: 12, count: 4, lavender: true, seed: 41 });
  // Small entry round terracotta herb pot on front-right edge
  const potX = cx + 22;
  const potZ = cz + 33;
  for (let y = 3; y <= 13; y += 1) {
    const rr = y === 13 ? 7.2 : lerp(5.0, 6.6, (y - 3) / 10);
    drawDisc(g, potX, y, potZ, rr, y === 13 || y === 3 ? P.terracottaDark : P.terracotta, 'tile');
  }
  drawDisc(g, potX, 13, potZ, 5.2, P.soil, 'soil');
  // Branching rosemary & lavender sprigs inside small terracotta entry pot (no round lollipop ball)
  drawDisc(g, potX, 14, potZ, 3.8, P.emeraldDark, 'foliage');
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    const tx = Math.round(potX + Math.cos(a) * 4.2);
    const tz = Math.round(potZ + Math.sin(a) * 4.2);
    const ty = 22 + (i % 2) * 3;
    drawBeam(g, [potX, 14, potZ], [tx, ty, tz], 1.25, 0.95, P.emeraldMid, 'foliage');
    if (i % 2 === 0) {
      drawBeam(g, [tx, ty - 2, tz], [tx, ty + 3, tz], 1.25, 0.95, P.lavenderLight, 'foliage');
    } else {
      drawDisc(g, tx, ty, tz, 1.5, P.emeraldBright, 'foliage');
    }
  }

  // --- 6. Dry hooped oak rain-barrel tucked beneath right-front corner (closed dry shell!) ---
  const bCx = cx + 44;
  const bCz = cz + 18;
  // Low stone barrel support cradle (y = 2..4)
  drawDisc(g, bCx, 3, bCz, 13.5, P.graniteDark, 'stone');
  drawDisc(g, bCx, 4, bCz, 12.5, P.graniteXZ, 'stone');
  const barBot = 5;
  const barTop = 38;
  for (let y = barBot; y <= barTop; y += 1) {
    const t = (y - barBot) / (barTop - barBot);
    const bulge = Math.sin(t * Math.PI) * 2.5;
    const rOut = 11.4 + bulge;
    const rIn = rOut - 2.1;
    const isHoop = y === barBot + 3 || y === barBot + 4 || y === barBot + 12 || y === barTop - 12 || y === barTop - 3 || y === barTop - 2;
    const ir = Math.ceil(rOut + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut + 0.12) {
          if (y <= barBot + 2) {
            setSafe(g, bCx + dx, y, bCz + dz, P.cedarDark, 'timber');
          } else if (d >= rIn) {
            setSafe(g, bCx + dx, y, bCz + dz, isHoop ? P.iron : P.oakBarrel, isHoop ? 'iron' : 'timber');
          }
        }
      }
    }
  }
  // Brass spigot tap protruding near barrel bottom (+Z front face)
  boxSafe(g, bCx - 1, 10, bCz + 11, bCx + 1, 12, bCz + 16, P.brass, 'brass');
  boxSafe(g, bCx - 1, 9, bCz + 15, bCx + 1, 10, bCz + 16, P.brassBright, 'brass');
  boxSafe(g, bCx - 2, 13, bCz + 13, bCx + 2, 14, bCz + 15, P.brassBright, 'brass');
  // Small dry brass dipper ladle resting securely hooked over barrel lip
  drawBeam(g, [bCx - 9, 26, bCz + 4], [bCx - 9, barTop + 2, bCz + 6], 0.9, 0.9, P.forged, 'forged_metal');
  drawBeam(g, [bCx - 9, barTop + 2, bCz + 6], [bCx - 5, barTop + 1, bCz + 10], 0.9, 0.9, P.forged, 'forged_metal');
  drawDisc(g, bCx - 9, 26, bCz + 4, 2.5, P.brass, 'brass');

  // --- 7. Continuous flowering climbing emerald & lavender vines wrapping posts & weaving across rafters ---
  // Helical woody vine trunks hugging corner posts closely with overlapping leafy tufts
  for (const [sx, sz, seed] of [[-1, 1, 3], [-1, -1, 7], [1, -1, 11], [1, 1, 15]]) {
    const px = cx + sx * pX;
    const pz = cz + sz * pZ;
    let prev = [px - sx * 3, 4, pz - sz * 2];
    for (let s = 1; s <= 22; s += 1) {
      const t = s / 22;
      const vy = Math.round(lerp(4, beamY + 8, t));
      const ang = t * Math.PI * 3.4 + seed;
      const vx = Math.round(px + Math.cos(ang) * 3.6);
      const vz = Math.round(pz + Math.sin(ang) * 3.6);
      drawBeam(g, prev, [vx, vy, vz], 1.15, 0.95, P.vineWood, 'timber');
      if (s >= 4) {
        const isBloom = s % 3 === 0;
        drawVineCluster(g, vx, vy, vz, isBloom ? 3.8 : 3.2, 2.8, 3.2, P, isBloom ? 0.42 : 0.14, seed + s * 5);
      }
      prev = [vx, vy, vz];
    }
  }
  // Meandering continuous diagonal & crosswise vine garlands woven through top cedar slats
  // (organic sweeping ribbons + dappled sunlit gaps showing cedar woodwork cleanly!)
  const vinePaths = [
    [[-62, -40], [-36, -30], [-10, -34], [22, -20], [54, -26]],
    [[-60, 38], [-34, 24], [-8, 30], [28, 18], [58, 32]],
    [[-56, -24], [-40, 2], [-22, 18], [-4, 4]],
    [[48, -36], [30, -8], [14, 14], [0, 34]],
    [[-18, -36], [2, -16], [24, -4], [52, 6]],
  ];
  for (let pIdx = 0; pIdx < vinePaths.length; pIdx += 1) {
    const pts = vinePaths[pIdx];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const segLen = Math.hypot(bx - ax, bz - az);
      const samples = Math.max(4, Math.ceil(segLen / 5));
      for (let k = 0; k <= samples; k += 1) {
        const u = k / samples;
        const gx = Math.round(cx + lerp(ax, bx, u) + Math.sin(u * Math.PI * 2 + pIdx) * 2.5);
        const gz = Math.round(cz + lerp(az, bz, u) + Math.cos(u * Math.PI * 2 + i) * 2.2);
        const gy = beamY + 11 + ((k + pIdx) % 2);
        if (k > 0) {
          const pu = (k - 1) / samples;
          const ppx = Math.round(cx + lerp(ax, bx, pu) + Math.sin(pu * Math.PI * 2 + pIdx) * 2.5);
          const ppz = Math.round(cz + lerp(az, bz, pu) + Math.cos(pu * Math.PI * 2 + i) * 2.2);
          drawBeam(g, [ppx, gy - 1, ppz], [gx, gy - 1, gz], 1.1, 1.0, P.vineWood, 'timber');
        }
        const rx = 5.4 + ((k * 3 + pIdx) % 3) * 1.4;
        const rz = 4.8 + ((k + i * 2) % 3) * 1.3;
        drawVineCluster(g, gx, gy, gz, rx, 2.8, rz, P, ((k + pIdx) % 2 === 0 ? 0.34 : 0.16), 300 + pIdx * 31 + i * 11 + k);
        // Occasional soft cascading lavender-tipped hanging vine tendril along front/side eaves
        if ((Math.abs(gz - cz) >= 28 || Math.abs(gx - cx) >= 48) && (k % 3 === 1)) {
          const drapeLen = 8 + ((pIdx * 3 + k) % 4) * 3;
          drawBeam(g, [gx, beamY + 10, gz], [gx, beamY + 10 - drapeLen, gz], 1.25, 0.95, P.emeraldMid, 'foliage');
          drawVineCluster(g, gx, beamY + 10 - drapeLen, gz, 2.2, 2.5, 2.2, P, 0.55, 500 + pIdx * 17 + k);
        }
      }
    }
  }

  // --- 8. Warm hanging brass garden lantern from front-center rafter ---
  const lanX = cx + 4;
  const lanZ = cz + 38;
  drawThickCord(g, [lanX, beamY + 2, lanZ], [lanX, beamY - 11, lanZ], P.iron, 'iron');
  drawDisc(g, lanX, beamY - 11, lanZ, 3.8, P.brass, 'brass');
  drawDisc(g, lanX, beamY - 12, lanZ, 4.6, P.brass, 'brass');
  boxSafe(g, lanX - 3, beamY - 21, lanZ - 3, lanX + 3, beamY - 20, lanZ + 3, P.brass, 'brass');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    boxSafe(g, lanX + ox, beamY - 20, lanZ + oz, lanX + ox, beamY - 12, lanZ + oz, P.brassBright, 'brass');
  }
  for (let y = beamY - 19; y <= beamY - 13; y += 1) {
    for (let u = -2; u <= 2; u += 1) {
      setSafe(g, lanX + u, y, lanZ + 3, P.lanternGlass, 'glass');
      setSafe(g, lanX + u, y, lanZ - 3, P.lanternGlass, 'glass');
      setSafe(g, lanX + 3, y, lanZ + u, P.lanternGlass, 'glass');
      setSafe(g, lanX - 3, y, lanZ + u, P.lanternGlass, 'glass');
    }
  }
  boxSafe(g, lanX - 1, beamY - 19, lanZ - 1, lanX + 1, beamY - 13, lanZ + 1, P.warmGlow, 'emissive_rune');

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
export const build = buildHomesteadBeehiveHerbPergola;
export const buildVisual = buildHomesteadBeehiveHerbPergola;
export default buildHomesteadBeehiveHerbPergola;
