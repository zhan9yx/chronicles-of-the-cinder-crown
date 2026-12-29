/**
 * @file src/content/packs/furnishings/at4_06_alchemist_alembic_rainbow_vials_bench.js
 * Stage 2 Atomic Asset Session 4 AT4-06 #2: `c5_furn_alchemist_alembic_rainbow_vials_bench` (炼金曲颈铜蒸馏釜与五彩药剂瓶实验台).
 * Alchemist's deep-walnut laboratory workbench (`VS = 0.02`, grounded cleanly at `minY = 0`)
 * featuring turned walnut legs with brass ferrules, dual under-table apothecary drawers and a
 * lower reagent carboy shelf, a left-side forged-iron tripod holding a hammered-copper swan-neck
 * alembic retort and serpentine cooling coil over an unlit brass spirit lamp (zero baked fire or
 * water voxels), a rear stepped wooden reagent rack displaying five-color corked potion vials
 * (crimson, amber, emerald, cobalt, amethyst) alongside a brass precision balance scale, a clean
 * right-front work surface (`alchemist_vial_surface`) with mortar, pestle and parchment scroll,
 * and side-hanging dark acid-resistant linen apron and wiping cloth (`clothParts: 2`, `pin: 'top'`).
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c5_furn_alchemist_alembic_rainbow_vials_bench';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 86;
const H = 82;
const D = 48;

export const spec = Object.freeze({
  id: entryId,
  name: '炼金曲颈铜蒸馏釜与五彩药剂瓶实验台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c5_furn_alchemist_alembic_rainbow_vials_bench_distill_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'alchemist_distill_station',
    kind: 'station',
    domain: 'alchemy_brewing',
    socket: 'sock_c5_furn_alchemist_alembic_rainbow_vials_bench_distill_front',
    at: [0, 0.88, 0],
  },
  {
    id: 'alchemist_vial_surface',
    kind: 'surface',
    socket: 'sock_c5_furn_alchemist_alembic_rainbow_vials_bench_distill_front',
    at: [0.42, 0.86, 0.06],
    clearanceM: [0.42, 0.28, 0.34],
    accepts: ['potion_vial', 'reagent_jar', 'mortar_pestle', 'alchemical_scroll'],
  },
);

function walnutBenchShader(baseHex, darkHex) {
  const hi = shadeColorHex(baseHex, 1.09);
  return (x, y, z) => {
    const grain = ((x >> 3) + (z >> 2)) & 1;
    if ((z & 3) === 0 && (x & 7) === 0) return darkHex;
    return grain ? baseHex : hi;
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

export function build(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // Alchemist Bench Palette (strictly 2 voxel materials: default walnut/slate/vials/scroll + forged_metal copper/brass/iron)
  const WALNUT_MID = 0x4d311e;
  const WALNUT_DARK = 0x331f12;
  const WALNUT_LIGHT = 0x69452c;
  const SLATE_MAT = 0x343a42;
  const STONE_MORTAR = 0x575d66;
  const CORK_WOOD = 0xa88454;
  const PARCHMENT = 0xd9cca8;
  const CARBOY_CLAY = 0x6b513e;
  const COPPER_MID = 0xb86a3a;
  const COPPER_LIGHT = 0xd4844e;
  const BRASS_GOLD = 0xc99c3c;
  const IRON_DARK = 0x262a30;

  // Five-color solid glazed potion vial hues (zero static water, zero forbidden glass)
  const VIAL_CRIMSON = 0xb82e3d;
  const VIAL_AMBER = 0xd9962b;
  const VIAL_EMERALD = 0x2b9c60;
  const VIAL_COBALT = 0x2f64b8;
  const VIAL_AMETHYST = 0x7a3ca8;
  const RAINBOW = [VIAL_CRIMSON, VIAL_AMBER, VIAL_EMERALD, VIAL_COBALT, VIAL_AMETHYST];

  const wood = walnutBenchShader(WALNUT_MID, WALNUT_DARK);

  // =========================================================================
  // 1. DEEP-WALNUT TURNED-LEG BENCH, DUAL DRAWERS & LOWER REAGENT SHELF (minY = 0)
  // =========================================================================
  // Four turned walnut legs with brass foot ferrules (x = 9..11, 74..76; z = 10..12, 35..37; gy = 0..40)
  for (const lx of [9, 74]) {
    for (const lz of [10, 35]) {
      for (let y = 0; y <= 40; y += 1) {
        const isTurnedWaist = (y >= 16 && y <= 20) || (y >= 26 && y <= 28);
        for (let dx = 0; dx <= 2; dx += 1) {
          for (let dz = 0; dz <= 2; dz += 1) {
            if (isTurnedWaist && (dx === 0 || dx === 2) && (dz === 0 || dz === 2)) continue;
            const isFerrule = y <= 2;
            const isRing = y === 15 || y === 21 || y === 29;
            const hex = isFerrule || isRing ? BRASS_GOLD : WALNUT_DARK;
            g.set(lx + dx, y, lz + dz, hex, (isFerrule || isRing) ? 'forged_metal' : 'timber');
          }
        }
      }
    }
  }

  // Lower reagent storage shelf & stretcher rails (y = 10..11, x = 11..74, z = 11..36)
  for (let z = 11; z <= 36; z += 1) {
    for (let x = 11; x <= 74; x += 1) {
      g.set(x, 10, z, WALNUT_DARK, 'timber');
      g.set(x, 11, z, wood(x, 11, z), 'timber');
    }
  }
  // Stored stoneware carboys & tall glass-glazed reagent jugs on lower shelf (y = 12..24)
  const lowerJugs = [
    { x: 18, z: 22, h: 11, col: CARBOY_CLAY },
    { x: 28, z: 20, h: 9, col: VIAL_COBALT },
    { x: 37, z: 24, h: 10, col: VIAL_EMERALD },
    { x: 56, z: 21, h: 11, col: CARBOY_CLAY },
    { x: 66, z: 24, h: 9, col: VIAL_AMBER },
  ];
  for (const j of lowerJugs) {
    for (let y = 12; y <= 12 + j.h; y += 1) {
      const r = y >= 12 + j.h - 2 ? 1.2 : 2.6;
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          if (dx * dx + dz * dz <= r * r) {
            const isCork = y === 12 + j.h;
            g.set(j.x + dx, y, j.z + dz, isCork ? CORK_WOOD : j.col, isCork ? 'endgrain' : 'glaze');
          }
        }
      }
    }
  }

  // Under-table apron frame & twin apothecary drawers with brass pull knobs (y = 33..40)
  for (let y = 33; y <= 40; y += 1) {
    for (let x = 11; x <= 74; x += 1) {
      g.set(x, y, 11, WALNUT_DARK, 'timber');
      g.set(x, y, 36, WALNUT_DARK, 'timber');
    }
    for (let z = 11; z <= 36; z += 1) {
      g.set(11, y, z, WALNUT_DARK, 'timber');
      g.set(74, y, z, WALNUT_DARK, 'timber');
    }
  }
  // Twin drawer fronts protruding cleanly at z = 37 (left x = 15..39, right x = 46..70, y = 34..39)
  for (const [dx0, dx1] of [[15, 39], [46, 70]]) {
    const mid = Math.floor((dx0 + dx1) * 0.5);
    for (let y = 34; y <= 39; y += 1) {
      for (let x = dx0; x <= dx1; x += 1) {
        const isBorder = y === 34 || y === 39 || x === dx0 || x === dx1;
        g.set(x, y, 37, isBorder ? WALNUT_DARK : WALNUT_LIGHT, 'timber');
      }
    }
    // Brass drawer handle knob
    g.set(mid - 1, 36, 38, BRASS_GOLD, 'forged_metal');
    g.set(mid, 36, 38, BRASS_GOLD, 'forged_metal');
    g.set(mid + 1, 36, 38, BRASS_GOLD, 'forged_metal');
  }

  // Thick deep-walnut tabletop (x = 7..78, z = 8..39, y = 41..42 -> 0.86m) with left slate distillation mat
  for (let z = 8; z <= 39; z += 1) {
    for (let x = 7; x <= 78; x += 1) {
      const onSlate = x >= 11 && x <= 42 && z >= 18 && z <= 36;
      const isTrim = x === 7 || x === 78 || z === 8 || z === 39;
      g.set(x, 41, z, WALNUT_DARK, 'timber');
      g.set(x, 42, z, isTrim ? WALNUT_DARK : onSlate ? SLATE_MAT : wood(x, 42, z), isTrim ? 'timber' : onSlate ? 'stone' : 'timber');
    }
  }

  // =========================================================================
  // 2. LEFT COPPER SWAN-NECK ALEMBIC RETORT, SERPENTINE COIL & UNLIT SPIRIT LAMP
  // =========================================================================
  const RETORT_X = 20;
  const RETORT_Z = 27;
  // Small unlit brass spirit lamp seated on slate mat (y = 43..47, ZERO fire/smoke voxels!)
  for (let y = 43; y <= 46; y += 1) {
    const r = y === 46 ? 1.4 : 2.3;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          g.set(RETORT_X + dx, y, RETORT_Z + dz, BRASS_GOLD, 'forged_metal');
        }
      }
    }
  }
  g.set(RETORT_X, 47, RETORT_Z, CORK_WOOD, 'endgrain'); // Dry unlit wick tip

  // Forged-iron three-legged tripod ring holding alembic retort (y = 43..52)
  for (const [lx, lz] of [[-4, -3], [4, -3], [0, 5]]) {
    for (let y = 43; y <= 51; y += 1) {
      g.set(RETORT_X + lx, y, RETORT_Z + lz, IRON_DARK, 'forged_metal');
    }
  }
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 3.8 && r <= 5.2) {
        g.set(RETORT_X + dx, 51, RETORT_Z + dz, IRON_DARK, 'forged_metal');
      }
    }
  }

  // Hammered-copper alembic retort kettle & Moor's-head dome (y = 52..67)
  for (let y = 52; y <= 67; y += 1) {
    const dy = y - 57;
    const rad = y <= 61 ? Math.sqrt(Math.max(0, 26 - dy * dy * 0.65)) : Math.max(1.2, 4.4 - (y - 61) * 0.55);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const isBand = y === 57 || y === 62;
        const hex = isBand ? BRASS_GOLD : (dx < 0 ? COPPER_LIGHT : COPPER_MID);
        g.set(RETORT_X + dx, y, RETORT_Z + dz, hex, 'forged_metal');
      }
    }
  }

  // Sweeping swan-neck copper condenser pipe arching continuously from retort dome (x = 20, y = 67) to coil top (x = 35, y = 67)
  let prevPy = 67;
  for (let x = RETORT_X; x <= 35; x += 1) {
    const t = (x - RETORT_X) / 15;
    const py = Math.round(67 + 7 * Math.sin(t * Math.PI));
    const yLo = Math.min(py, prevPy);
    const yHi = Math.max(py, prevPy);
    for (let y = yLo; y <= yHi; y += 1) {
      g.set(x, y, RETORT_Z, COPPER_LIGHT, 'forged_metal');
      g.set(x, y - 1, RETORT_Z, COPPER_MID, 'forged_metal');
    }
    prevPy = py;
  }

  // Serpentine spiral copper cooling coil & iron stand (x = 32..38, z = 24..30, y = 43..67)
  for (let y = 43; y <= 67; y += 1) {
    g.set(39, y, RETORT_Z, IRON_DARK, 'forged_metal');
  }
  for (let x = 35; x <= 39; x += 1) {
    g.set(x, 67, RETORT_Z, IRON_DARK, 'forged_metal');
    g.set(x, 51, RETORT_Z, IRON_DARK, 'forged_metal');
  }
  // Dense continuous helical copper coil (~4 turns) anchored from swan-neck outlet (35,67) down into cobalt flask (35,49)
  let lastSx = 35;
  let lastSy = 67;
  let lastSz = RETORT_Z;
  const coilSteps = 220;
  for (let i = 0; i <= coilSteps; i += 1) {
    const t = i / coilSteps;
    const sy = Math.round(67 - t * 18); // descends 67 -> 49
    const turns = 4.0;
    const ang = t * turns * Math.PI * 2;
    const radEnv = Math.sin(Math.min(1, t * 8) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - t) * 8) * Math.PI * 0.5);
    const r = 2.4 * radEnv;
    const sx = 35 + Math.round(Math.cos(ang) * r);
    const sz = RETORT_Z + Math.round(Math.sin(ang) * r);
    // Bridge axis-by-axis for guaranteed 6-connected continuity
    const dx = Math.sign(sx - lastSx);
    for (let cx = lastSx; cx !== sx; cx += dx) {
      g.set(cx, lastSy, lastSz, COPPER_LIGHT, 'forged_metal');
    }
    const dz = Math.sign(sz - lastSz);
    for (let cz = lastSz; cz !== sz; cz += dz) {
      g.set(sx, lastSy, cz, COPPER_LIGHT, 'forged_metal');
    }
    const dy = Math.sign(sy - lastSy);
    for (let cy = lastSy; cy !== sy; cy += dy) {
      g.set(sx, cy, sz, COPPER_MID, 'forged_metal');
    }
    g.set(sx, sy, sz, i % 2 === 0 ? COPPER_LIGHT : COPPER_MID, 'forged_metal');
    lastSx = sx;
    lastSy = sy;
    lastSz = sz;
  }
  // Receiving cobalt alembic flask seated under coil outlet (x = 35, z = 27, y = 43..50)
  for (let y = 43; y <= 49; y += 1) {
    const r = y >= 47 ? 1.1 : 2.3;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          g.set(35 + dx, y, RETORT_Z + dz, VIAL_COBALT, 'glaze');
        }
      }
    }
  }

  // =========================================================================
  // 3. REAR STEPPED REAGENT RACK, FIVE-COLOR RAINBOW VIALS & BRASS SCALE
  // =========================================================================
  // Three-tier stepped walnut apothecary shelf along rear edge (x = 12..74, z = 9..16, y = 43..64)
  for (const [tierZ0, tierZ1, tierY] of [[13, 16, 48], [11, 14, 55], [9, 12, 62]]) {
    for (let x = 12; x <= 74; x += 1) {
      for (let z = tierZ0; z <= tierZ1; z += 1) {
        g.set(x, tierY, z, WALNUT_MID, 'timber');
      }
      // Front brass retaining rail along each shelf tier
      g.set(x, tierY + 2, tierZ1, BRASS_GOLD, 'forged_metal');
    }
  }
  // Vertical walnut hutch side uprights & backpanel (x = 12, 43, 74, y = 43..66)
  for (const ux of [12, 43, 74]) {
    for (let y = 43; y <= 65; y += 1) {
      for (let z = 9; z <= 16; z += 1) {
        if (y > 55 && z > 13) continue;
        g.set(ux, y, z, WALNUT_DARK, 'timber');
      }
    }
  }
  for (let y = 43; y <= 65; y += 1) {
    for (let x = 13; x <= 73; x += 1) {
      g.set(x, y, 9, WALNUT_DARK, 'timber');
    }
  }

  // Rainbow corked potion vials neatly lined across all 3 tiers (extra vials gated on detail)
  const tiers = [
    { y: 49, z: 14, step: detail ? 5 : 9 },
    { y: 56, z: 12, step: detail ? 5 : 9 },
    { y: 63, z: 10, step: detail ? 6 : 10 },
  ];
  for (let tIdx = 0; tIdx < tiers.length; tIdx += 1) {
    const tr = tiers[tIdx];
    let vCount = 0;
    for (let vx = 16; vx <= 70; vx += tr.step) {
      if (Math.abs(vx - 43) <= 2) continue;
      const col = RAINBOW[(tIdx * 2 + vCount) % RAINBOW.length];
      vCount += 1;
      for (let y = tr.y; y <= tr.y + 3; y += 1) {
        g.set(vx, y, tr.z, col, 'glaze');
        g.set(vx + 1, y, tr.z, col, 'glaze');
        g.set(vx, y, tr.z + 1, col, 'glaze');
        g.set(vx + 1, y, tr.z + 1, col, 'glaze');
      }
      g.set(vx, tr.y + 4, tr.z, CORK_WOOD, 'endgrain'); // Cork stopper
      g.set(vx + 1, tr.y + 4, tr.z, CORK_WOOD, 'endgrain');
    }
  }

  // Brass precision balance scale perched at center-back (x = 46..58, z = 19..21, y = 43..59)
  const SCALE_X = 52;
  const SCALE_Z = 20;
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(SCALE_X + dx, 43, SCALE_Z + dz, BRASS_GOLD, 'forged_metal');
    }
  }
  for (let y = 44; y <= 58; y += 1) {
    g.set(SCALE_X, y, SCALE_Z, BRASS_GOLD, 'forged_metal');
  }
  for (let x = SCALE_X - 5; x <= SCALE_X + 5; x += 1) {
    g.set(x, 57, SCALE_Z, BRASS_GOLD, 'forged_metal');
  }
  for (const px of [SCALE_X - 5, SCALE_X + 5]) {
    for (let y = 50; y <= 56; y += 1) {
      g.set(px, y, SCALE_Z, IRON_DARK, 'forged_metal');
    }
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        g.set(px + dx, 49, SCALE_Z + dz, BRASS_GOLD, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 4. RIGHT-FRONT WORK AREA (alchemist_vial_surface), MORTAR & FORMULA SCROLL
  // =========================================================================
  // Basalt mortar bowl & angled pestle tucked at front-right corner (x = 72..76, z = 34..38, y = 43..48)
  for (let y = 43; y <= 46; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 5) continue;
        if (y >= 45 && d2 <= 1) continue; // Hollow mortar cup
        g.set(74 + dx, y, 36 + dz, STONE_MORTAR, 'stone');
      }
    }
  }
  g.set(74, 45, 36, CORK_WOOD, 'endgrain');
  g.set(75, 46, 36, CORK_WOOD, 'endgrain');
  g.set(76, 47, 36, CORK_WOOD, 'endgrain');

  // Unrolled cream parchment alchemical formula scroll tucked neatly at right edge (x = 71..76, z = 22..30, y = 43)
  for (let z = 22; z <= 30; z += 1) {
    for (let x = 71; x <= 76; x += 1) {
      const isRoller = z === 22 || z === 30;
      g.set(x, 43, z, isRoller ? BRASS_GOLD : PARCHMENT, isRoller ? 'forged_metal' : 'fabric');
    }
  }

  // Side brass pegs for hanging acid-resistant apron & wiping cloth
  g.set(79, 39, 24, BRASS_GOLD, 'forged_metal');
  for (let z = 19; z <= 29; z += 1) {
    g.set(6, 39, z, BRASS_GOLD, 'forged_metal');
  }

  // =========================================================================
  // 5. ACID-RESISTANT LINEN APRON & BENCH WIPING CLOTH (2 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Dark indigo-charcoal acid-resistant linen alchemist apron on right peg
    Object.freeze({
      position: Object.freeze([toX(79.4), toY(27.0), toZ(24.0)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x2c3645,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.5,
    }),
    // Folded sage-grey linen bench wiping cloth on left brass rail
    Object.freeze({
      position: Object.freeze([toX(5.6), toY(31.0), toZ(24.0)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x7d857b,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.8,
    }),
  ]);

  const h = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    clothParts,
    kineticParts: Object.freeze([]),
  });
  h.groundOffsetY = 0;
  return h;
}

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = defaultPreset) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = defaultPreset) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = defaultPreset) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
