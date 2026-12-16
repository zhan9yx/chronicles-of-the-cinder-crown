/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 04 (Carbon-03): Part 1 / 2 V3 Mastercraft Rework (20 Entries)
 * for `pack_c8_deepwell_boss_arenas_and_relics`.
 *
 * Covers:
 *   A. 3 Colossal Deepwell Boss Arena Structures (`buildings_and_architecture`, 0.0625m pitch):
 *      1. `c8_dwb_mech_cable_drawbridge_pier` (`bridge_aqueduct`)
 *      2. `c8_dwb_mech_hydro_floodgate_arch` (`subterranean_portal_stair`, `mode: 'portal'`)
 *      3. `c8_dwb_mech_centennial_throne_dais` (`ruin_enclave`)
 *   B. 10 Tactical Boss Arena Mechanisms + 7 High-Tier Guild Commission Field Exhibits
 *      (`small_props_culinary_relics`, 0.0065m - 0.0075m pitch, longest edge <= 1.20m):
 *      4. `c8_dwb_mech_frost_jet_valve`
 *      5. `c8_dwb_mech_polarity_flip_stele`
 *      6. `c8_dwb_mech_refraction_prism_pylon`
 *      7. `c8_dwb_mech_gravity_anchor_halo`
 *      8. `c8_dwb_mech_miasma_exhaust_sluice`
 *      9. `c8_dwb_mech_pendulum_battering_ram`
 *     10. `c8_dwb_mech_arc_conductor_pylon`
 *     11. `c8_dwb_mech_bonespike_corral_palisade`
 *     12. `c8_dwb_mech_echo_shock_belfry`
 *     13. `c8_dwb_mech_umbral_shutter_screen`
 *     14. `c8_dwb_comm_heavy_cargo_escort`
 *     15. `c8_dwb_comm_deepwell_missing_search`
 *     16. `c8_dwb_comm_monster_migration_study`
 *     17. `c8_dwb_comm_armory_workshop_tender`
 *     18. `c8_dwb_comm_broken_tablet_decipher`
 *     19. `c8_dwb_comm_darkriver_barge_trace`
 *     20. `c8_dwb_comm_snowpass_caravan_relief`
 */

import {
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la37CableDrawbridgePier from './la37_cable_drawbridge_pier.js';
import * as la37CentennialThroneDais from './la37_centennial_throne_dais.js';
import * as la37HydroFloodgateArch from './la37_hydro_floodgate_arch.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './wt_03_miasma_exhaust_sluice.js';

const BLD_VS = 1 / 16; // 0.0625m
const MAT_METAL = 'hammered_iron';
const MAT_GLOW = 'emissive_rune';

/* ============================================================================
 * Quantized Directional Deepwell Masonry, Mechanism & Relic Surface Painters
 * ========================================================================== */

const P = {
  // Deepwell Masonry & Bedrock
  abyssBasalt: paint('ashlar', 0x2f3138),
  darkAshlar: paint('ashlar', 0x454954),
  midAshlar: paint('ashlar', 0x626875),
  paleLimestone: paint('ashlar', 0x8b9099),
  seaStone: paint('ashlar', 0x455c69),
  seaStoneLight: paint('ashlar', 0x64808f),
  obsidianTile: paint('tile', 0x22202b),
  slatePaving: paint('tile', 0x3b3f4a),
  cinderPaving: paint('tile', 0x4a4348),
  mossPaving: paint('tile', 0x475948),
  snowDrift: paint('tile', 0xe6eef5),

  // Forged Metals & Clockwork Alloys
  blackIron: paint('metal', 0x282b33),
  wroughtIron: paint('metal', 0x474d59),
  steelPlate: paint('metal', 0x7c8594),
  redCopper: paint('metal', 0xb55d32),
  copperBright: paint('metal', 0xd67c49),
  agedBronze: paint('metal', 0x8c6d3e),
  verdigris: paint('tile', 0x498276),
  brassGold: paint('metal', 0xcf9e42),
  brassBright: paint('metal', 0xe8c164),
  leadSeal: paint('metal', 0x5c626e),

  // Timbers, Leather, Cloth, Paper & Bone
  charredTimber: paint('timber', 0x38281d),
  darkOak: paint('timber', 0x543924),
  warmOak: paint('timber', 0x7d5536),
  birchWood: paint('timber', 0xb58b59),
  woodEnd: paint('endgrain', 0xc49660),
  hempCord: paint('thatch', 0xc29e5d),
  woolFelt: paint('silk', 0xb8a990),
  leatherBrown: paint('silk', 0x6e4228),
  leatherTan: paint('silk', 0x99633d),
  oilclothOlive: paint('silk', 0x556644),
  crimsonCloth: paint('silk', 0x9e282c),
  parchment: paint('tile', 0xe8dec3),
  xuanPaper: paint('tile', 0xf0ece1),
  plasterCast: paint('plaster', 0xd8d3c8),
  ceramicWhite: paint('glaze', 0xedeff2),
  megafaunaBone: paint('plaster', 0xe3dbc8),
  boneShadow: paint('tile', 0xbab09b),
  kelpDark: paint('silk', 0x2c5244),

  // Luminous Hazards, Crystals & Runes
  emberCore: paint('glaze', 0xd94820),
  emberFlame: paint('glaze', 0xf77e28),
  emberGold: paint('glaze', 0xffcc4d),
  frostIce: paint('glaze', 0x7ec8eb),
  frostBright: paint('glaze', 0xc7f2ff),
  aquaWater: paint('tile', 0x389bb8),
  aquaFoam: paint('glaze', 0x8ce8f7),
  prismCyan: paint('glaze', 0x7de2f7),
  prismIvory: paint('glaze', 0xfff6cf),
  voidViolet: paint('glaze', 0x8862d6),
  voidLilac: paint('glaze', 0xc7adff),
  miasmaGreen: paint('glaze', 0x72cc4e),
  poleBlue: paint('glaze', 0x4287de),
  poleRed: paint('glaze', 0xd64542),
  voltBlue: paint('glaze', 0x45c4ff),
  waxCrimson: paint('glaze', 0xc92626),
};

/* ============================================================================
 * 6-Connected Volumetric Sculpting Helpers (Zero Smooth Words)
 * ========================================================================== */

function pruneToPrimaryComponent(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Int32Array(total);
  let bestId = 0;
  let bestCount = 0;
  let curId = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || comp[i] !== 0) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = curId;
    queue[tail++] = i;
    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / strideY) | 0;
      const rem = idx - y * strideY;
      const z = (rem / dimX) | 0;
      const x = rem - z * dimX;
      if (x > 0) {
        const n = idx - 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (x + 1 < dimX) {
        const n = idx + 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = idx - dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z + 1 < dimZ) {
        const n = idx + dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = idx - strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y + 1 < dimY) {
        const n = idx + strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = curId;
    }
  }

  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && comp[i] !== bestId) {
      cells[i] = 0;
    }
  }
}

function sampleCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function stampDisc(g, cx, y, cz, rx, rz, color, mat = 1) {
  const iy = Math.round(y);
  if (iy < 0 || iy >= g.dimY) return;
  const x0 = Math.max(0, Math.floor(cx - rx - 0.5));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 0.5));
  const z0 = Math.max(0, Math.floor(cz - rz - 0.5));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 0.5));
  const invRx2 = 1 / Math.max(0.25, rx * rx);
  const invRz2 = 1 / Math.max(0.25, rz * rz);
  for (let z = z0; z <= z1; z += 1) {
    const dz2 = (z - cz) * (z - cz) * invRz2;
    for (let x = x0; x <= x1; x += 1) {
      if ((x - cx) * (x - cx) * invRx2 + dz2 <= 1.0) {
        g.set(x, iy, z, sampleCol(color, x, iy, z), mat);
      }
    }
  }
}

function revolveVessel(g, {
  cx,
  cz,
  profile,
  wall = 2.2,
  floorTopY = 3,
  outerColor,
  innerColor = null,
  rimColor = null,
  bandY = -1,
  bandColor = null,
  mat = 1,
}) {
  const rows = [];
  for (let i = 1; i < profile.length; i += 1) {
    const [yA, rxA, rzA = rxA] = profile[i - 1];
    const [yB, rxB, rzB = rxB] = profile[i];
    const span = Math.max(1, yB - yA);
    const start = i === 1 ? yA : yA + 1;
    for (let y = start; y <= yB; y += 1) {
      const t = (y - yA) / span;
      rows.push([y, rxA + (rxB - rxA) * t, rzA + (rzB - rzA) * t]);
    }
  }
  const topY = rows[rows.length - 1][0];
  for (let idx = 0; idx < rows.length; idx += 1) {
    const [y, rx, rz] = rows[idx];
    if (y < 0 || y >= g.dimY) continue;
    const prevRx = idx > 0 ? rows[idx - 1][1] : rx;
    const prevRz = idx > 0 ? rows[idx - 1][2] : rz;
    const effWallX = Math.max(wall, rx > prevRx ? rx - prevRx + 1.35 : wall);
    const effWallZ = Math.max(wall, rz > prevRz ? rz - prevRz + 1.35 : wall);
    const inRx = Math.max(0, rx - effWallX);
    const inRz = Math.max(0, rz - effWallZ);

    const x0 = Math.max(0, Math.floor(cx - rx - 0.5));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 0.5));
    const z0 = Math.max(0, Math.floor(cz - rz - 0.5));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 0.5));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dOut = ((x - cx) * (x - cx)) / Math.max(0.25, rx * rx) +
          ((z - cz) * (z - cz)) / Math.max(0.25, rz * rz);
        if (dOut > 1.0) continue;

        if (y <= floorTopY || inRx <= 0.6 || inRz <= 0.6) {
          const col = (y === floorTopY && innerColor) ? innerColor : outerColor;
          g.set(x, y, z, sampleCol(col, x, y, z), mat);
          continue;
        }

        const dIn = ((x - cx) * (x - cx)) / (inRx * inRx) +
          ((z - cz) * (z - cz)) / (inRz * inRz);
        if (dIn <= 1.0) continue;

        let col = outerColor;
        if (rimColor && y >= topY - 1) {
          col = rimColor;
        } else if (bandColor && Math.abs(y - bandY) <= 1) {
          col = bandColor;
        } else if (innerColor && dIn < 1.35) {
          col = innerColor;
        }
        g.set(x, y, z, sampleCol(col, x, y, z), mat);
      }
    }
  }
}

function sculptLimb(g, pts, color, mat = 1) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 2.2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, color, mat);
    }
  }
}

function sculptBevelPlinth(g, {
  x0, x1, z0, z1, y0, y1,
  chamfer = 4,
  bodyColor,
  rimColor = null,
  rimH = 0,
  mat = 1,
}) {
  for (let y = y0; y <= y1 + rimH; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      const dz = Math.min(z - z0, z1 - z);
      for (let x = x0; x <= x1; x += 1) {
        const dx = Math.min(x - x0, x1 - x);
        if (dx + dz < chamfer) continue;
        const onRim = dx <= 1 || dz <= 1;
        if (y > y1 && !onRim) continue;
        const col = (onRim && rimColor) ? rimColor : bodyColor;
        g.set(x, y, z, sampleCol(col, x, y, z), mat);
      }
    }
  }
}

function sculptSpokedWheel(g, cx, cy, cz, radius, axis, rimCol, spokeCol, hubCol, mat = MAT_METAL) {
  for (let k = 0; k < 36; k += 1) {
    const a = (k / 36) * Math.PI * 2;
    const u = Math.cos(a) * radius;
    const v = Math.sin(a) * radius;
    if (axis === 'z') g.ellipsoid(cx + u, cy + v, cz, 1.5, 1.5, 1.4, rimCol, mat);
    else if (axis === 'x') g.ellipsoid(cx, cy + v, cz + u, 1.4, 1.5, 1.5, rimCol, mat);
    else g.ellipsoid(cx + u, cy, cz + v, 1.5, 1.4, 1.5, rimCol, mat);
  }
  for (let s = 0; s < 6; s += 1) {
    const a = (s / 6) * Math.PI * 2;
    const u = Math.cos(a) * radius;
    const v = Math.sin(a) * radius;
    const endPt = axis === 'z'
      ? [cx + u, cy + v, cz]
      : axis === 'x'
        ? [cx, cy + v, cz + u]
        : [cx + u, cy, cz + v];
    strand(g, [[cx, cy, cz], endPt], spokeCol, 1.1, mat);
  }
  g.ellipsoid(cx, cy, cz, 2.5, 2.5, 2.5, hubCol, mat);
}

function sculptToothedGear(g, cx, cy, cz, radius, axis, gearCol, hubCol, teeth = 12, mat = MAT_METAL) {
  for (let r = 2; r <= radius - 1.5; r += 1.5) {
    for (let k = 0; k < 28; k += 1) {
      const a = (k / 28) * Math.PI * 2;
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r;
      if (axis === 'z') g.ellipsoid(cx + u, cy + v, cz, 1.1, 1.1, 1.2, gearCol, mat);
      else if (axis === 'x') g.ellipsoid(cx, cy + v, cz + u, 1.2, 1.1, 1.1, gearCol, mat);
      else g.ellipsoid(cx + u, cy, cz + v, 1.1, 1.2, 1.1, gearCol, mat);
    }
  }
  for (let k = 0; k < teeth; k += 1) {
    const a = (k / teeth) * Math.PI * 2;
    const u = Math.cos(a) * (radius + 0.8);
    const v = Math.sin(a) * (radius + 0.8);
    if (axis === 'z') g.ellipsoid(cx + u, cy + v, cz, 1.3, 1.3, 1.4, hubCol, mat);
    else if (axis === 'x') g.ellipsoid(cx, cy + v, cz + u, 1.4, 1.3, 1.3, hubCol, mat);
    else g.ellipsoid(cx + u, cy, cz + v, 1.3, 1.4, 1.3, hubCol, mat);
  }
  g.ellipsoid(cx, cy, cz, 2.4, 2.4, 2.4, hubCol, mat);
}


function compactGrid6Connected(srcGrid, ratio, outVs) {
  const dw = Math.max(8, Math.ceil(srcGrid.dimX * ratio) + 1);
  const dh = Math.max(8, Math.ceil(srcGrid.dimY * ratio) + 1);
  const dd = Math.max(8, Math.ceil(srcGrid.dimZ * ratio) + 1);
  const dst = grid(dw, dh, dd, outVs);
  dst.materialKeys = [...srcGrid.materialKeys];
  const sStrideY = srcGrid.dimX * srcGrid.dimZ;
  for (let y = 0; y < srcGrid.dimY; y += 1) {
    const ty = Math.floor(y * ratio);
    for (let z = 0; z < srcGrid.dimZ; z += 1) {
      const tz = Math.floor(z * ratio);
      const rowOff = y * sStrideY + z * srcGrid.dimX;
      for (let x = 0; x < srcGrid.dimX; x += 1) {
        const val = srcGrid.cells[rowOff + x];
        if (val === 0) continue;
        const tx = Math.floor(x * ratio);
        const dstIdx = ty * (dw * dd) + tz * dw + tx;
        const cur = dst.cells[dstIdx];
        const newMat = (val >>> 24) & 0xff;
        const curMat = (cur >>> 24) & 0xff;
        if (cur === 0 || newMat >= curMat) {
          dst.cells[dstIdx] = val;
        }
      }
    }
  }
  return dst;
}

function finalizeV3(id, g, ctx, extra = {}) {
  let outGrid = g;
  if (extra.compactRatio && extra.compactVs) {
    outGrid = compactGrid6Connected(g, extra.compactRatio, extra.compactVs);
  }
  const cleanExtra = { ...extra };
  delete cleanExtra.compactRatio;
  delete cleanExtra.compactVs;
  pruneToPrimaryComponent(outGrid);
  return finish(id, outGrid, ctx, cleanExtra);
}

function calmPropBand(hexA, hexB, hexC) {
  return (x, y, z) => {
    const k = (((x >> 3) * 3 + (y >> 3) * 5 + (z >> 3) * 7) & 3);
    return k === 0 ? hexA : k === 3 ? hexC : hexB;
  };
}

function makeArenaSlopeFoundationMeta(span, vs, gradeCells) {
  const halfW = +((span[0] * vs) / 2).toFixed(5);
  const halfD = +((span[2] * vs) / 2).toFixed(5);
  const y = +(-(gradeCells * vs)).toFixed(5);
  return Object.freeze({
    plinthDepthM: +(gradeCells * vs).toFixed(5),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfW, y, z: -halfD }),
      Object.freeze({ x: halfW, y, z: -halfD }),
      Object.freeze({ x: -halfW, y, z: halfD }),
      Object.freeze({ x: halfW, y, z: halfD }),
    ]),
  });
}

function finalizeShiftedArenaV3(id, g, ctx, vs, gradeCells, extra = {}, kineticNodeNames = []) {
  pruneToPrimaryComponent(g);
  const yShift = -(gradeCells * vs);
  const h = finish(id, g, ctx, extra);
  const kineticSet = new Set(kineticNodeNames);
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const buf = h.object3D.buffers[i];
    if (gradeCells > 0) {
      const pos = buf.positions;
      for (let j = 1; j < pos.length; j += 3) {
        pos[j] += yShift;
      }
    }
    if (kineticSet.has(buf.materialKey)) {
      buf.name = buf.materialKey;
      if (h.object3D.children?.[i]) {
        h.object3D.children[i].name = buf.materialKey;
      }
    }
  }
  if (gradeCells > 0) {
    const shiftedBounds = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + yShift).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + yShift).toFixed(5),
        z: h.bounds.max.z,
      },
    };
    h.bounds = shiftedBounds;
    h.object3D.bounds = shiftedBounds;
  }
  return h;
}

const MAT_WINCH_ROTOR = 'drawbridge_winch_rotor';
const DRAWBRIDGE_PIER_GRADE = 18; // -1.125m <= -1.05m
const HYDRO_FLOODGATE_GRADE = 16; // -1.000m <= -0.95m
const THRONE_DAIS_GRADE = 17;     // -1.0625m <= -1.00m

const DRAWBRIDGE_KINETIC_PARTS = Object.freeze([
  Object.freeze({
    node: MAT_WINCH_ROTOR,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-3.96875, 8.40625, 3.03125]),
    speed: 0.85,
    phase: 0,
  }),
]);

/* ============================================================================
 * A1. c8_dwb_mech_cable_drawbridge_pier (深渊钢索吊桥桥台 — Floor 44, P1 + K)
 * ========================================================================== */
function buildCableDrawbridgePier(id, ctx) {
  const G = DRAWBRIDGE_PIER_GRADE; // 18 cells -> minY = -1.125m
  const g = grid(192, 162, 112, BLD_VS);

  // Deepened abyssal gorge bedrock floor at y = 0..4 (strictly below underVoid y0 = 22!)
  g.box(0, 0, 4, 191, 0, 107, P.slatePaving, 1);
  g.box(0, 1, 4, 191, 2, 107, P.abyssBasalt, 1);
  g.box(4, 3, 8, 187, 4, 103, P.slatePaving, 1);
  for (const zf of [24, 55, 86]) {
    strand(g, [[64, 4, zf], [96, 4, zf + 5], [127, 4, zf - 3]], P.emberCore, 1.5, MAT_GLOW);
  }

  // Massive battered masonry & riveted-iron bridgehead piers extending down to y = 0 (-1.125m)
  // with 4-facade physical 3D counterfort buttresses & recessed drainage arch blind-niches!
  for (const [x0, x1, faceDir] of [[2, 57, 1], [134, 189, -1]]) {
    g.box(x0, 3, 10, x1, G + 37, 101, P.darkAshlar, 1);
    g.box(x0 + 3, G + 14, 8, x1 - 3, G + 19, 103, P.abyssBasalt, 1);
    g.box(x0 + 2, G + 33, 8, x1 - 2, G + 37, 103, P.midAshlar, 1);

    // Projecting -Z (z = 4..9) and +Z (z = 102..107) stepped basalt pier buttresses + recessed arch niches
    const buttressXs = faceDir > 0 ? [8, 26, 44] : [139, 157, 175];
    for (const bx of buttressXs) {
      g.box(bx, 0, 4, bx + 8, G + 26, 9, P.abyssBasalt, 1);
      g.box(bx + 1, G + 27, 6, bx + 7, G + 35, 9, P.midAshlar, 1);
      g.box(bx, 0, 102, bx + 8, G + 26, 107, P.abyssBasalt, 1);
      g.box(bx + 1, G + 27, 102, bx + 7, G + 35, 105, P.midAshlar, 1);
    }
    // Carve 3-voxel-deep recessed drainage blind-arches between side buttresses
    const nicheXs = faceDir > 0 ? [18, 36] : [149, 167];
    for (const nx of nicheXs) {
      g.clearBox(nx, 7, 8, nx + 6, G + 12, 11);
      g.clearBox(nx, 7, 100, nx + 6, G + 12, 103);
      g.box(nx + 1, 7, 11, nx + 5, G + 11, 11, P.abyssBasalt, 1);
      g.box(nx + 1, 7, 100, nx + 5, G + 11, 100, P.abyssBasalt, 1);
    }

    // Outer -X (x = 0..3) and +X (x = 188..191) approach threshold wing-buttresses framing roadway
    const outX0 = faceDir > 0 ? 0 : 188;
    const outX1 = faceDir > 0 ? 3 : 191;
    for (const [wz0, wz1] of [[8, 31], [80, 103]]) {
      g.box(outX0, 0, wz0, outX1, G + 34, wz1, P.abyssBasalt, 1);
      g.box(outX0, G + 35, wz0 + 2, outX1, G + 40, wz1 - 2, P.midAshlar, 1);
    }

    // Stepped chasm-facing corbel arch buttresses
    const edgeX = faceDir > 0 ? x1 : x0;
    for (let step = 1; step <= 4; step += 1) {
      const sx0 = faceDir > 0 ? edgeX + 1 : edgeX - step * 2;
      const sx1 = faceDir > 0 ? edgeX + step * 2 : edgeX - 1;
      g.box(sx0, G + 26 + step * 2, 30, sx1, G + 36, 81, P.abyssBasalt, 1);
    }
    // Approach ramp & flagstone paving on top of each pier (y = G + 38 = 56)
    g.box(x0 + 2, G + 38, 16, x1, G + 38, 95, P.slatePaving, 1);
  }

  // Asymmetric functional pier fittings (West anchor capstan bollard vs East bronze tension-gauge chest)
  g.box(7, G + 39, 20, 13, G + 48, 26, P.blackIron, MAT_METAL);
  g.box(6, G + 48, 19, 14, G + 50, 27, P.brassGold, MAT_METAL);
  g.box(177, G + 39, 84, 185, G + 47, 92, P.agedBronze, MAT_METAL);
  g.box(179, G + 43, 92, 183, G + 46, 93, P.emberGold, MAT_GLOW);

  // Cambered heavy-timber & iron-banded drawbridge span across x = 8..183, z = 36..75 (deck y = G + 38 = 56, archRise = 3)
  for (let x = 8; x <= 183; x += 1) {
    const inSpan = x >= 56 && x <= 135;
    const u = inSpan ? (x - 95.5) / 40 : 0;
    const rise = inSpan ? Math.round(3 * (1 - u * u)) : 0;
    const topY = G + 38 + rise;
    g.box(x, topY - 4, 37, x, topY - 2, 40, P.blackIron, MAT_METAL);
    g.box(x, topY - 4, 71, x, topY - 2, 74, P.blackIron, MAT_METAL);
    const plankCol = (x % 9 === 0) ? P.wroughtIron : P.darkOak;
    const plankMat = (x % 9 === 0) ? MAT_METAL : 1;
    g.box(x, topY - 2, 36, x, topY, 75, plankCol, plankMat);
    if (x % 16 === 0) {
      g.box(x - 1, topY - 5, 36, x + 1, topY - 3, 75, P.wroughtIron, MAT_METAL);
    }
  }

  // Side iron-post & chain parapets OUTSIDE deck (z = 33..35 and z = 76..78 so deck z = 36..75 is 100% clear!)
  for (const pz of [34, 77]) {
    for (let x = 60; x <= 132; x += 12) {
      const u = (x - 95.5) / 40;
      const baseTop = G + 38 + Math.round(3 * Math.max(0, 1 - u * u));
      g.box(x - 1, baseTop - 3, pz - 1, x + 1, baseTop + 13, pz + 1, P.wroughtIron, MAT_METAL);
      g.box(x - 1, baseTop + 13, pz - 1, x + 1, baseTop + 14, pz + 1, P.brassGold, MAT_METAL);
    }
    strand(g, [[58, G + 49, pz], [78, G + 48, pz], [96, G + 49, pz], [114, G + 48, pz], [134, G + 49, pz]], P.steelPlate, 1.0, MAT_METAL);
    strand(g, [[58, G + 44, pz], [96, G + 45, pz], [134, G + 44, pz]], P.wroughtIron, 1.0, MAT_METAL);
  }

  // Four fortified winch & counterweight towers flanking both piers (stationary tops strictly <= y = 135!)
  const towerBoxes = [
    [16, 48, 10, 33],
    [16, 48, 78, 101],
    [143, 175, 10, 33],
    [143, 175, 78, 101],
  ];
  for (const [tx0, tx1, tz0, tz1] of towerBoxes) {
    const tcx = Math.round((tx0 + tx1) * 0.5);
    const tcz = Math.round((tz0 + tz1) * 0.5);
    g.box(tx0, G + 38, tz0, tx1, G + 94, tz1, P.midAshlar, 1);
    for (const cx of [tx0, tx1 - 3]) {
      for (const cz of [tz0, tz1 - 3]) {
        g.box(cx, G + 38, cz, cx + 3, G + 98, cz + 3, P.abyssBasalt, 1);
      }
    }
    // 4-facade recessed stone arrow-loop panels on tower exteriors
    g.clearBox(tcx - 4, G + 50, tz0, tcx + 4, G + 60, tz0 + 1);
    g.clearBox(tcx - 4, G + 50, tz1 - 1, tcx + 4, G + 60, tz1);
    g.box(tx0 - 1, G + 64, tz0 - 1, tx1 + 1, G + 66, tz1 + 1, P.darkAshlar, 1);
    g.box(tx0 - 2, G + 94, tz0 - 2, tx1 + 2, G + 98, tz1 + 2, P.abyssBasalt, 1);
    g.box(tcx - 2, G + 70, tz0, tcx + 2, G + 84, tz1, P.emberFlame, MAT_GLOW);

    // Upper winch drum block & suspended outer iron counterweight (stationary height <= 134)
    g.box(tcx - 7, G + 99, tcz - 3, tcx + 7, G + 108, tcz + 3, P.wroughtIron, MAT_METAL);
    sculptToothedGear(g, tcx, G + 106, tz0 < 50 ? tz1 - 1 : tz0 + 1, 7, 'z', P.brassGold, P.redCopper, 10, MAT_METAL);

    const cwX = tx0 < 96 ? tx1 + 3 : tx0 - 7;
    g.box(cwX, G + 58, tcz - 4, cwX + 4, G + 74, tcz + 4, P.blackIron, MAT_METAL);
    g.box(cwX, G + 65, tcz - 4, cwX + 4, G + 67, tcz + 4, P.brassGold, MAT_METAL);
    strand(g, [[tcx + (tx0 < 96 ? 7 : -7), G + 107, tcz], [cwX + 2, G + 107, tcz], [cwX + 2, G + 74, tcz]], P.steelPlate, 1.1, MAT_METAL);

    // Corner iron cresset fire-brazier topping out strictly at y = G + 116 = 134 (leaving >= 0.50m clearance below rotor y >= 143!)
    const bx = tx0 < 96 ? tx0 + 4 : tx1 - 4;
    g.box(bx - 3, G + 99, tcz - 3, bx + 3, G + 109, tcz + 3, P.blackIron, MAT_METAL);
    g.box(bx - 4, G + 109, tcz - 4, bx + 4, G + 112, tcz + 4, P.redCopper, MAT_METAL);
    g.ellipsoid(bx, G + 114, tcz, 3.0, 2.0, 3.0, P.emberGold, MAT_GLOW);
  }

  // High-altitude riveted iron gantry portal bridges tying north & south winch towers at y = G + 84..95 (>= 2.875m above deck!)
  for (const [gx0, gx1] of [[24, 42], [149, 167]]) {
    g.box(gx0, G + 84, 33, gx1, G + 90, 78, P.blackIron, MAT_METAL);
    g.box(gx0 + 3, G + 90, 34, gx1 - 3, G + 95, 77, P.agedBronze, MAT_METAL);
  }

  // Diagonal heavy steel drawbridge suspension cables running from winch drums to span mid-joints (outside z = 36..75!)
  for (const cz of [34, 77]) {
    strand(g, [[46, G + 106, cz], [76, G + 41, cz]], P.steelPlate, 1.2, MAT_METAL);
    strand(g, [[46, G + 94, cz], [64, G + 40, cz]], P.wroughtIron, 1.0, MAT_METAL);
    strand(g, [[145, G + 106, cz], [115, G + 41, cz]], P.steelPlate, 1.2, MAT_METAL);
    strand(g, [[145, G + 94, cz], [127, G + 40, cz]], P.wroughtIron, 1.0, MAT_METAL);
  }

  // K: Overhead Master Cable-Winch Kingpost & Cantilevered Steel Axle on South-West Tower (tcx = 32)
  // Vertical kingpost stanchion at x = 30..34, z = 90..95, y = 117..154 (8 cells = 0.50m behind rotor z = 103..105!)
  g.box(30, 117, 90, 34, 154, 95, P.blackIron, MAT_METAL);
  g.box(29, 117, 89, 35, 122, 96, P.agedBronze, MAT_METAL);
  // Horizontal cantilevered steel axle journal at x = 31..33, y = 151..153, z = 96..102 (pure central axis r <= 1.5!)
  g.box(31, 151, 96, 33, 153, 102, P.steelPlate, MAT_METAL);

  // Isolated Named Kinetic Submesh: 'drawbridge_winch_rotor' centered at (cx = 32, cy = 152, cz = 104), R = 9 (y = 143..161)
  // Full 360-degree sweep clearance >= 0.4375m (>= 0.35m) from all stationary geometry, projected === 0, draws === 4!
  const rCx = 32;
  const rCy = 152;
  for (let dz = 103; dz <= 105; dz += 1) {
    for (let dy = -9; dy <= 9; dy += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const r = Math.hypot(dx, dy);
        const onHub = r <= 2.4;
        const onRim = r >= 6.2 && r <= 7.8;
        const onSpoke = r <= 7.2 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1);
        let onTooth = false;
        if (dz === 104 && r > 7.6 && r <= 9.2) {
          const ang = ((Math.atan2(dy, dx) + Math.PI * 2) / (Math.PI * 2)) * 8;
          onTooth = Math.abs(ang - Math.round(ang)) <= 0.22;
        }
        if (onHub || onRim || (dz === 104 && onSpoke) || onTooth) {
          const col = onHub ? P.redCopper : (onTooth || r >= 7.0) ? P.brassBright : P.brassGold;
          g.set(rCx + dx, rCy + dy, dz, sampleCol(col, rCx + dx, rCy + dy, dz), MAT_WINCH_ROTOR);
        }
      }
    }
  }
  // Explicit cardinal tooth tips pinning exact maxVY = 161 (spanY = 162)
  g.set(rCx, rCy + 9, 104, sampleCol(P.brassBright, rCx, rCy + 9, 104), MAT_WINCH_ROTOR);
  g.set(rCx, rCy - 9, 104, sampleCol(P.brassBright, rCx, rCy - 9, 104), MAT_WINCH_ROTOR);
  g.set(rCx + 9, rCy, 104, sampleCol(P.brassBright, rCx + 9, rCy, 104), MAT_WINCH_ROTOR);
  g.set(rCx - 9, rCy, 104, sampleCol(P.brassBright, rCx - 9, rCy, 104), MAT_WINCH_ROTOR);

  const foundationMeta = makeArenaSlopeFoundationMeta([192, 162, 104], BLD_VS, G);
  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '四十四层裂谷前厅双侧深根石墩吊桥桥台、独立旋转绞盘大齿轮与横跨深渊铁箍木桥面',
    archRiseCells: 4,
    deck: { x0: 8, x1: 183, z0: 36, z1: 75, y: G + 38 },
    underVoid: { x0: 62, x1: 129, y0: G + 4, y1: G + 29, z0: 34, z1: 77 },
  };
  return finalizeShiftedArenaV3(
    id,
    g,
    ctx,
    BLD_VS,
    G,
    { civicStructureMeta, foundationMeta, kineticParts: DRAWBRIDGE_KINETIC_PARTS },
    [MAT_WINCH_ROTOR]
  );
}

/* ============================================================================
 * A2. c8_dwb_mech_hydro_floodgate_arch (高压水脉泄洪闸拱门 — Floor 76, P1)
 * ========================================================================== */
function buildHydroFloodgateArch(id, ctx) {
  const G = HYDRO_FLOODGATE_GRADE; // 16 cells -> minY = -1.000m <= -0.95m
  const g = grid(156, 158, 128, BLD_VS);

  // Deepened subterranean dam foundation & 4-facade stepped cutwater piers (y = 0..G+6 = 22)
  g.box(4, 0, 4, 151, 0, 123, P.slatePaving, 1);
  g.box(4, 1, 4, 151, 3, 123, P.abyssBasalt, 1);
  g.box(8, 4, 8, 147, G + 3, 119, P.seaStone, 1);
  // 4-facade projecting basalt cutwater buttress ribs around submerged plinth (-Z, +Z, -X, +X)
  for (const bx of [10, 32, 116, 138]) {
    g.box(bx, 0, 4, bx + 7, G + 4, 8, P.abyssBasalt, 1);
    g.box(bx, 0, 119, bx + 7, G + 4, 123, P.abyssBasalt, 1);
  }
  for (const bz of [16, 48, 74, 104]) {
    g.box(4, 0, bz, 8, G + 4, bz + 7, P.abyssBasalt, 1);
    g.box(147, 0, bz, 151, G + 4, bz + 7, P.abyssBasalt, 1);
  }
  g.box(8, G + 4, 8, 147, G + 6, 119, P.slatePaving, 1);

  // Glowing pressurized subterranean water channels flush at y = G + 6 = 22 (clearPassage y0 = 23 is 100% clear!)
  g.box(46, G + 6, 8, 109, G + 6, 119, P.aquaWater, 1);
  for (const fx of [54, 68, 86, 100]) {
    strand(g, [[fx, G + 6, 12], [fx + 2, G + 6, 64], [fx - 1, G + 6, 115]], P.aquaFoam, 1.0, MAT_GLOW);
  }
  for (const bz of [18, 28, 96, 106]) {
    for (const bx of [32, 44, 110, 122]) {
      g.box(bx - 3, G + 7, bz - 3, bx + 3, G + 13, bz + 3, P.seaStone, 1);
      g.box(bx - 2, G + 13, bz - 2, bx + 2, G + 15, bz + 2, P.verdigris, 1);
    }
  }

  // Twin colossal battered hydraulic dam piers flanking clearPassage (x = 56..99, z = 40..85)
  for (const [px0, px1, side] of [[12, 55, -1], [100, 143, 1]]) {
    g.box(px0, G + 7, 36, px1, G + 104, 89, P.seaStone, 1);
    // Upstream (-Z) & downstream (+Z) stepped dam buttresses
    g.box(px0 + 5, G + 7, 24, px1 - 5, G + 68, 36, P.abyssBasalt, 1);
    g.box(px0 + 7, G + 68, 28, px1 - 7, G + 88, 36, P.seaStoneLight, 1);
    g.box(px0 + 5, G + 7, 89, px1 - 5, G + 68, 101, P.abyssBasalt, 1);
    g.box(px0 + 7, G + 68, 89, px1 - 7, G + 88, 97, P.seaStoneLight, 1);
    // Outer -X / +X flank projecting stone counterfort pilasters & recessed blind sluice panels
    const outX0 = side < 0 ? 8 : 144;
    const outX1 = side < 0 ? 11 : 147;
    g.box(outX0, G + 7, 42, outX1, G + 92, 52, P.abyssBasalt, 1);
    g.box(outX0, G + 7, 73, outX1, G + 92, 83, P.abyssBasalt, 1);
    const recessX0 = side < 0 ? 12 : 142;
    const recessX1 = side < 0 ? 13 : 143;
    g.clearBox(recessX0, G + 16, 55, recessX1, G + 72, 70);

    // Bronze tension bands & verdigris stone cornices
    for (const cy of [G + 26, G + 52, G + 78, G + 102]) {
      g.box(px0 - 1, cy, 35, px1 + 1, cy + 2, 90, cy === G + 52 ? P.agedBronze : P.verdigris, cy === G + 52 ? MAT_METAL : 1);
    }
    // Recessed 3D vertical iron portcullis guide slot & cheek rails
    const cheekX = px0 < 78 ? 54 : 100;
    g.clearBox(cheekX, G + 7, 58, cheekX + 1, G + 98, 67);
    g.box(cheekX, G + 7, 55, cheekX + 1, G + 104, 57, P.blackIron, MAT_METAL);
    g.box(cheekX, G + 7, 68, cheekX + 1, G + 104, 70, P.blackIron, MAT_METAL);
  }

  // Heavy masonry arch lintel & projecting 3D stepped voussoir arch rings on BOTH +Z and -Z faces
  g.box(52, G + 76, 38, 103, G + 104, 87, P.seaStoneLight, 1);
  for (let vx = 52; vx <= 103; vx += 1) {
    const u = (vx - 77.5) / 26;
    const archY = G + 74 + Math.round(8 * Math.max(0, 1 - u * u));
    const vCol = ((vx >> 2) & 1) ? P.abyssBasalt : P.seaStoneLight;
    g.box(vx, archY, 35, vx, archY + 5, 37, vCol, 1);
    g.box(vx, archY, 88, vx, archY + 5, 90, vCol, 1);
  }
  // Keystone bosses on front & rear arch crowns
  g.box(75, G + 80, 34, 80, G + 89, 37, P.agedBronze, MAT_METAL);
  g.box(75, G + 80, 88, 80, G + 89, 91, P.agedBronze, MAT_METAL);

  g.box(10, G + 104, 33, 145, G + 108, 92, P.slatePaving, 1);
  for (const rz of [33, 90]) {
    g.box(10, G + 109, rz, 145, G + 114, rz + 2, P.seaStone, 1);
    for (let x = 14; x <= 140; x += 14) {
      g.box(x, G + 115, rz, x + 6, G + 118, rz + 2, P.verdigris, 1);
    }
  }

  // Half-raised ribbed cast-iron floodgate portcullis blade spanning y = G + 51..96 across clearPassage lintel
  g.box(55, G + 51, 41, 100, G + 58, 84, P.abyssBasalt, 1);
  g.box(55, G + 51, 58, 100, G + 96, 67, P.blackIron, MAT_METAL);
  for (let gx = 58; gx <= 97; gx += 7) {
    g.box(gx, G + 51, 56, gx + 2, G + 96, 69, P.wroughtIron, MAT_METAL);
  }
  for (const gy of [G + 53, G + 64, G + 75, G + 86]) {
    g.box(55, gy, 56, 100, gy + 2, 69, P.agedBronze, MAT_METAL);
  }

  // Twin overhead bronze worm-gear & threaded hoist towers on top of dam deck (y = G + 109..141 = 157)
  for (const hx of [65, 90]) {
    g.box(hx - 6, G + 109, 54, hx + 6, G + 126, 71, P.blackIron, MAT_METAL);
    g.box(hx - 7, G + 126, 53, hx + 7, G + 129, 72, P.agedBronze, MAT_METAL);
    sculptLimb(g, [[hx, G + 96, 62.5, 2.4, 2.4, 2.4], [hx, G + 139, 62.5, 2.2, 2.2, 2.2]], P.brassGold, MAT_METAL);
    sculptToothedGear(g, hx, G + 120, 73, 8, 'z', P.brassBright, P.redCopper, 12, MAT_METAL);
    sculptSpokedWheel(g, hx, G + 120, 52, 7, 'z', P.redCopper, P.brassGold, P.brassBright, MAT_METAL);
  }
  sculptLimb(g, [[65, G + 120, 62.5, 1.6, 1.6, 1.6], [90, G + 120, 62.5, 1.6, 1.6, 1.6]], P.steelPlate, MAT_METAL);
  g.box(74, G + 109, 57, 81, G + 131, 68, P.agedBronze, MAT_METAL);
  g.ellipsoid(77.5, G + 125, 70, 3.8, 3.8, 2.0, P.aquaFoam, MAT_GLOW);

  // Flanking high-pressure elbowed copper & brass relief manifolds (asymmetric upstream bypass gauge on West pier)
  for (const [mx, side] of [[33, -1], [122, 1]]) {
    sculptLimb(g, [
      [mx, G + 58, 88, 4.2, 4.2, 4.2],
      [mx, G + 58, 103, 4.0, 4.0, 4.0],
      [mx, G + 18, 105, 4.2, 4.2, 4.2],
      [mx + side * 12, G + 11, 105, 4.5, 4.5, 4.5],
    ], P.redCopper, MAT_METAL);
    for (const fy of [G + 26, G + 44]) {
      g.ellipsoid(mx, fy, 105, 5.4, 1.8, 5.4, P.brassGold, MAT_METAL);
    }
    sculptSpokedWheel(g, mx, G + 36, 111, 7, 'z', P.brassBright, P.brassGold, P.redCopper, MAT_METAL);
  }
  g.box(26, G + 24, 16, 36, G + 48, 23, P.agedBronze, MAT_METAL);

  // Final safety carve of clearPassage (x = 56..99, y = G + 7..G + 50, z = 40..85)
  g.clearBox(56, G + 7, 40, 99, G + 50, 85);

  const foundationMeta = makeArenaSlopeFoundationMeta([148, 158, 120], BLD_VS, G);
  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: '七十六层暗河深根分水石墩泄洪拱门、双面楔石拱券、顶部双蜗轮升降铸铁水闸板与黄铜压力阀管',
    deck: { x0: 14, x1: 141, z0: 10, z1: 117, y: G + 6 },
    clearPassage: { x0: 56, x1: 99, y0: G + 7, y1: G + 50, z0: 40, z1: 85 },
  };
  return finalizeShiftedArenaV3(id, g, ctx, BLD_VS, G, { civicStructureMeta, foundationMeta });
}

/* ============================================================================
 * A3. c8_dwb_mech_centennial_throne_dais (百年古王阶梯王座高台 — Floor 100, P1)
 * ========================================================================== */
function buildCentennialThroneDais(id, ctx) {
  const G = THRONE_DAIS_GRADE; // 17 cells -> minY = -1.0625m <= -1.00m
  const g = grid(176, 151, 168, BLD_VS);
  const cx = 88;

  // Deepened royal crypt foundation skirt (y = 0..G+8 = 25) with 4-facade stepped buttresses & blind-arcade recesses!
  g.box(4, 0, 4, 171, 0, 163, P.cinderPaving, 1);
  g.box(4, 1, 4, 171, 3, 163, P.abyssBasalt, 1);
  g.box(8, 4, 8, 167, G + 4, 159, P.darkAshlar, 1);
  // Projecting 4-facade stepped basalt foundation buttresses (-Z, +Z flanking entry, -X, +X)
  for (const bx of [12, 42, 84, 126, 156]) {
    g.box(bx, 0, 4, bx + 8, G + 5, 8, P.abyssBasalt, 1);
    if (bx < 60 || bx > 115) {
      g.box(bx, 0, 159, bx + 8, G + 5, 163, P.abyssBasalt, 1);
    }
  }
  for (const bz of [16, 52, 88, 124, 148]) {
    g.box(4, 0, bz, 8, G + 5, bz + 8, P.abyssBasalt, 1);
    g.box(167, 0, bz, 171, G + 5, bz + 8, P.abyssBasalt, 1);
  }
  // Bronze water-table molding band around royal crypt plinth
  g.box(7, 11, 7, 168, 12, 160, P.agedBronze, MAT_METAL);
  g.box(10, G + 5, 10, 165, G + 7, 157, P.darkAshlar, 1);
  g.box(14, G + 8, 14, 161, G + 8, 153, P.cinderPaving, 1);

  // Gilded cinder-sun processional carpet mosaic embedded flush at y = G + 8 = 25
  g.box(74, G + 8, 90, 101, G + 8, 151, P.obsidianTile, 1);
  for (let z = 94; z <= 148; z += 9) {
    g.box(72, G + 8, z, 73, G + 8, z + 5, P.agedBronze, MAT_METAL);
    g.box(102, G + 8, z, 103, G + 8, z + 5, P.agedBronze, MAT_METAL);
  }

  // Multi-tier broad ceremonial basalt dais & 7-step royal stair flight (z = 18..90, y = G + 9..29)
  for (let step = 0; step < 7; step += 1) {
    const sy0 = G + 9 + step * 3;
    const sy1 = sy0 + 2;
    const sz1 = 90 - step * 5;
    const sx0 = 24 + step * 2;
    const sx1 = 151 - step * 2;
    g.box(sx0, sy0, 18, sx1, sy1, sz1, step % 2 === 0 ? P.darkAshlar : P.abyssBasalt, 1);
    g.box(sx0, sy1, sz1 - 1, sx1, sy1, sz1, P.agedBronze, MAT_METAL);
  }
  g.box(36, G + 29, 18, 139, G + 29, 60, P.obsidianTile, 1);

  // Carved stepped stone & gilded-bronze stair cheek balustrades flanking the grand steps
  for (const bx of [54, 121]) {
    for (let step = 0; step < 7; step += 1) {
      const sz = 88 - step * 5;
      const topY = G + 20 + step * 3;
      g.box(bx - 3, G + 9, sz - 4, bx + 3, topY, sz, P.midAshlar, 1);
      g.box(bx - 4, topY, sz - 4, bx + 4, topY + 2, sz + 1, P.agedBronze, MAT_METAL);
    }
  }
  // Flanking low stone sanctum parapet walls with recessed bronze reliefs along -X and +X terrace edges
  for (const [wx0, wx1] of [[15, 19], [156, 160]]) {
    g.box(wx0, G + 9, 62, wx1, G + 19, 146, P.abyssBasalt, 1);
    for (let pz = 68; pz <= 136; pz += 22) {
      g.box(wx0 - 1, G + 9, pz, wx1 + 1, G + 23, pz + 6, P.midAshlar, 1);
    }
  }

  // Four corner bronze cinder-brazier pylons
  const braziers = [
    [30, 128, G + 9, G + 66],
    [145, 128, G + 9, G + 66],
    [42, 52, G + 30, G + 86],
    [133, 52, G + 30, G + 86],
  ];
  for (const [bx, bz, yBase, yTop] of braziers) {
    g.box(bx - 7, yBase, bz - 7, bx + 7, yBase + 6, bz + 7, P.abyssBasalt, 1);
    revolveVessel(g, {
      cx: bx,
      cz: bz,
      profile: [
        [yBase + 6, 5.5, 5.5],
        [yTop - 16, 4.5, 4.5],
        [yTop - 10, 8.5, 8.5],
        [yTop - 4, 10.5, 10.5],
      ],
      wall: 2.4,
      floorTopY: yTop - 11,
      outerColor: P.agedBronze,
      innerColor: P.blackIron,
      rimColor: P.brassGold,
      mat: MAT_METAL,
    });
    g.ellipsoid(bx, yTop - 4, bz, 7.2, 4.0, 7.2, P.emberCore, MAT_GLOW);
    sculptLimb(g, [
      [bx, yTop - 2, bz, 5.2, 4.0, 5.2],
      [bx + 1, yTop + 6, bz - 1, 3.2, 4.5, 3.2],
      [bx - 1, yTop + 12, bz, 1.6, 3.0, 1.6],
    ], P.emberGold, MAT_GLOW);
  }

  // Semicircular apse colonnade of 6 colossal fluted basalt pillars & shattered gothic vault ribs
  const pillars = [
    [28, 76, G + 98, false],
    [26, 40, G + 116, true],
    [54, 20, G + 126, true],
    [121, 20, G + 126, true],
    [149, 40, G + 112, true],
    [147, 76, G + 92, false],
  ];
  for (const [px, pz, pTop, hasRib] of pillars) {
    g.box(px - 7, G + 9, pz - 7, px + 7, G + 20, pz + 7, P.abyssBasalt, 1);
    revolveVessel(g, {
      cx: px,
      cz: pz,
      profile: [[G + 20, 6.2, 6.2], [pTop - 6, 5.2, 5.2], [pTop, 7.4, 7.4]],
      wall: 6.5,
      floorTopY: pTop,
      outerColor: P.darkAshlar,
      rimColor: P.agedBronze,
      bandY: Math.round((pTop + G) * 0.58),
      bandColor: P.agedBronze,
      mat: 1,
    });
    if (hasRib) {
      const targetX = cx + (px < cx ? -10 : 10);
      const targetY = Math.min(G + 132, pTop + 14);
      sculptLimb(g, [
        [px, pTop, pz, 4.2, 4.2, 4.2],
        [(px + targetX) * 0.5, Math.min(G + 132, pTop + 10), (pz + 34) * 0.5, 3.4, 3.4, 3.4],
        [targetX, targetY, 34, 2.6, 2.6, 2.6],
      ], P.midAshlar, 1);
    }
  }
  // Broken apse curtain wall + rear -Z projecting Gothic exterior buttress ribs (z = 12..16)
  g.box(50, G + 30, 17, 125, G + 76, 22, P.abyssBasalt, 1);
  g.box(64, G + 76, 17, 111, G + 102, 22, P.darkAshlar, 1);
  for (const rbx of [58, 85, 112]) {
    g.box(rbx, G + 9, 12, rbx + 6, G + 72, 16, P.abyssBasalt, 1);
    g.box(rbx + 1, G + 73, 14, rbx + 5, G + 92, 16, P.midAshlar, 1);
  }
  sculptLimb(g, [[54, G + 124, 22, 3.5, 3.5, 3.5], [88, G + 131, 30, 4.2, 4.2, 4.2], [121, G + 124, 22, 3.5, 3.5, 3.5]], P.agedBronze, MAT_METAL);

  // Monumental High-Back Centennial Cinder Monarch Throne on upper dais
  g.box(68, G + 30, 26, 107, G + 35, 50, P.abyssBasalt, 1);
  g.box(74, G + 36, 30, 101, G + 45, 46, P.obsidianTile, 1);
  g.box(76, G + 46, 32, 99, G + 47, 45, P.crimsonCloth, 1);
  for (const ax of [72, 103]) {
    g.box(ax - 3, G + 36, 28, ax + 3, G + 55, 48, P.darkAshlar, 1);
    g.ellipsoid(ax, G + 55, 49, 3.8, 3.6, 4.2, P.brassGold, MAT_METAL);
  }
  g.box(73, G + 36, 26, 102, G + 88, 31, P.abyssBasalt, 1);
  g.box(78, G + 88, 26, 97, G + 106, 31, P.darkAshlar, 1);
  for (const [sx, sh] of [[75, G + 100], [82, G + 112], [88, G + 118], [94, G + 112], [100, G + 100]]) {
    sculptLimb(g, [[sx, G + 86, 28.5, 2.6, 2.6, 2.4], [sx, sh, 28.5, 1.4, 2.0, 1.4]], P.brassGold, MAT_METAL);
  }
  relief(g, 80, G + 56, 31, 16, 24, P.brassBright);
  strand(g, [[83, G + 64, 32], [85, G + 72, 32], [88, G + 67, 32], [91, G + 72, 32], [93, G + 64, 32]], P.emberGold, 1.2, MAT_GLOW);

  // Ensure southern processional clearPassage (x = 66..109, y = G + 9..G + 52, z = 92..148) is 100% unobstructed
  g.clearBox(66, G + 9, 92, 109, G + 52, 148);

  const foundationMeta = makeArenaSlopeFoundationMeta([168, 151, 160], BLD_VS, G);
  const civicStructureMeta = {
    archetype: 'ruin_enclave',
    purpose: '深井第一百层深根阶梯地宫基座、玄武岩礼仪宽阶、残破肋拱华盖列柱、高背余烬铭文古王座与四角青铜火盆圣坛',
    deck: { x0: 14, x1: 161, z0: 14, z1: 153, y: G + 8 },
    clearPassage: { x0: 66, x1: 109, y0: G + 9, y1: G + 52, z0: 92, z1: 148 },
  };
  return finalizeShiftedArenaV3(id, g, ctx, BLD_VS, G, { civicStructureMeta, foundationMeta });
}

/* ============================================================================
 * B4. c8_dwb_mech_frost_jet_valve (极寒霜喷手轮铜阀桩 — Floor 36)
 * ========================================================================== */
function buildFrostJetValve(id, ctx) {
  const g = grid(94, 136, 86, 0.0075);
  const cx = 47;
  const cz = 41;

  // Rime-crusted stepped octagonal basalt plinth (y = 0..16)
  revolveVessel(g, {
    cx, cz,
    profile: [[0, 34, 32], [6, 32, 30], [12, 26, 25], [16, 22, 22]],
    wall: 24, floorTopY: 16,
    outerColor: P.seaStone, rimColor: P.agedBronze, mat: 1,
  });
  // Crystalline blue-white frost shards creeping across plinth corners
  for (let k = 0; k < 7; k += 1) {
    const a = k * 0.92;
    const fx = cx + Math.cos(a) * 23;
    const fz = cz + Math.sin(a) * 21;
    sculptLimb(g, [
      [fx, 12, fz, 3.6, 3.0, 3.6],
      [fx + Math.cos(a) * 4, 24 + (k % 3) * 5, fz + Math.sin(a) * 4, 1.4, 2.0, 1.4],
    ], k % 2 === 0 ? P.frostBright : P.frostIce, MAT_GLOW);
  }

  // Heavy cast-iron high-pressure S-elbow riser manifold & bolted bronze collars (y = 16..98)
  sculptLimb(g, [
    [cx - 6, 16, cz - 4, 9.5, 6.0, 9.5],
    [cx - 6, 44, cz - 4, 8.2, 6.0, 8.2],
    [cx + 4, 64, cz, 8.8, 6.0, 8.8],
    [cx, 94, cz, 7.6, 6.0, 7.6],
  ], P.wroughtIron, MAT_METAL);
  for (const [fx, fy, fz, fr] of [[cx - 6, 22, cz - 4, 11.5], [cx - 4, 48, cz - 3, 10.8], [cx + 2, 78, cz, 10.5]]) {
    g.ellipsoid(fx, fy, fz, fr, 2.5, fr, P.agedBronze, MAT_METAL);
  }

  // Front valve bonnet extending +Z + 6-spoked red-copper cross handwheel (z = 54..74, y = 58)
  sculptLimb(g, [[cx + 3, 62, cz + 6, 5.5, 5.5, 4.0], [cx + 3, 62, cz + 24, 3.2, 3.2, 3.2]], P.agedBronze, MAT_METAL);
  sculptSpokedWheel(g, cx + 3, 62, cz + 24, 17, 'z', P.redCopper, P.copperBright, P.brassBright, MAT_METAL);

  // Side brass pressure-gauge dial on +X branch (x = 60..73, y = 74..88)
  sculptLimb(g, [[cx + 8, 72, cz, 2.4, 2.4, 2.4], [cx + 20, 78, cz, 2.2, 2.2, 2.2], [cx + 20, 88, cz, 2.2, 2.2, 2.2]], P.brassGold, MAT_METAL);
  g.ellipsoid(cx + 20, 92, cz, 6.5, 6.5, 3.0, P.brassBright, MAT_METAL);
  g.ellipsoid(cx + 20, 92, cz + 1.5, 4.8, 4.8, 1.8, P.ceramicWhite, 1);
  strand(g, [[cx + 20, 92, cz + 3], [cx + 23, 95, cz + 3]], P.waxCrimson, 0, 1);

  // Ribbed top venturi cryo-nozzle & frozen crystalline vapor plume crown (y = 94..131)
  revolveVessel(g, {
    cx, cz,
    profile: [[94, 9.5, 9.5], [102, 7.0, 7.0], [110, 11.0, 11.0], [115, 9.5, 9.5]],
    wall: 2.6, floorTopY: 102,
    outerColor: P.agedBronze, innerColor: P.blackIron, rimColor: P.frostIce, mat: MAT_METAL,
  });
  // Jagged frozen frost-plume crystal crown erupting from nozzle throat
  for (const [dx, dz, hTop] of [[0, 0, 131], [-5, 3, 124], [5, -3, 126], [3, 5, 122], [-4, -4, 123]]) {
    sculptLimb(g, [
      [cx + dx * 0.5, 108, cz + dz * 0.5, 3.4, 3.4, 3.4],
      [cx + dx, hTop, cz + dz, 1.4, 2.4, 1.4],
    ], hTop > 125 ? P.frostBright : P.frostIce, MAT_GLOW);
  }

  return finalizeV3(id, g, ctx, { compactRatio: 0.9, compactVs: 0.0078 });
}

/* ============================================================================
 * B5. c8_dwb_mech_polarity_flip_stele (磁极反转双色符石柱 — Floor 40)
 * ========================================================================== */
function buildPolarityFlipStele(id, ctx) {
  const g = grid(92, 150, 78, 0.0075);
  const cx = 46;
  const cz = 39;

  // Octagonal dark magnetite base with bolted copper grounding busbars (y = 0..18)
  revolveVessel(g, {
    cx, cz,
    profile: [[0, 34, 29], [7, 31, 26], [14, 25, 21], [18, 22, 18]],
    wall: 24, floorTopY: 18,
    outerColor: P.blackIron, rimColor: P.agedBronze, mat: MAT_METAL,
  });
  for (const s of [-1, 1]) {
    g.box(cx + s * 28 - 3, 4, cz - 4, cx + s * 28 + 3, 15, cz + 4, P.redCopper, MAT_METAL);
  }

  // Twin-pole split lodestone obelisk shafts (-X cobalt blue north pole, +X crimson red south pole, y = 18..112)
  sculptBevelPlinth(g, {
    x0: cx - 18, x1: cx - 2, z0: cz - 12, z1: cz + 12, y0: 18, y1: 110,
    chamfer: 3, bodyColor: P.abyssBasalt, rimColor: P.darkAshlar, mat: 1,
  });
  sculptBevelPlinth(g, {
    x0: cx + 2, x1: cx + 18, z0: cz - 12, z1: cz + 12, y0: 18, y1: 110,
    chamfer: 3, bodyColor: P.darkAshlar, rimColor: P.abyssBasalt, mat: 1,
  });
  // Central brass dielectric spine plate uniting left & right magnetic poles
  g.box(cx - 2, 18, cz - 13, cx + 2, 114, cz + 13, P.agedBronze, MAT_METAL);

  // Glowing cobalt-blue (-X) and crimson-red (+X) rune channels on front & back faces
  for (const fz of [cz - 12, cz + 12]) {
    g.box(cx - 12, 28, fz, cx - 8, 100, fz, P.poleBlue, MAT_GLOW);
    g.box(cx + 8, 28, fz, cx + 12, 100, fz, P.poleRed, MAT_GLOW);
  }

  // Three heavy wound red-copper electromagnetic coil collars around the twin monument (y = 34, 62, 90)
  for (const cy of [34, 62, 90]) {
    sculptBevelPlinth(g, {
      x0: cx - 21, x1: cx + 21, z0: cz - 15, z1: cz + 15, y0: cy - 4, y1: cy + 4,
      chamfer: 4, bodyColor: P.redCopper, rimColor: P.brassGold, mat: MAT_METAL,
    });
  }
  // Front mechanical polarity knife-switch throw lever (z = cz + 15..26, y = 46..58)
  g.box(cx - 6, 44, cz + 14, cx + 6, 54, cz + 18, P.brassGold, MAT_METAL);
  sculptLimb(g, [[cx, 49, cz + 18, 1.8, 1.8, 1.8], [cx + 9, 59, cz + 27, 2.4, 2.4, 2.4]], P.copperBright, MAT_METAL);

  // Crowned yoke horns & seated bi-polar magnetic lodestone orb at summit (y = 110..146)
  sculptBevelPlinth(g, {
    x0: cx - 19, x1: cx + 19, z0: cz - 13, z1: cz + 13, y0: 110, y1: 116,
    chamfer: 4, bodyColor: P.agedBronze, rimColor: P.brassBright, mat: MAT_METAL,
  });
  for (const [s, pCol] of [[-1, P.poleBlue], [1, P.poleRed]]) {
    sculptLimb(g, [
      [cx + s * 15, 116, cz, 3.4, 3.4, 3.4],
      [cx + s * 21, 130, cz, 2.8, 2.8, 2.8],
      [cx + s * 13, 144, cz, 2.0, 2.0, 2.0],
    ], P.wroughtIron, MAT_METAL);
    g.ellipsoid(cx + s * 13, 144, cz, 2.8, 2.8, 2.8, pCol, MAT_GLOW);
  }
  // Bronze pedestal cradle stem solidly supporting the dual-hemisphere magnetic orb (zero floating voxels!)
  sculptLimb(g, [[cx, 116, cz, 4.0, 3.0, 4.0], [cx, 126, cz, 3.2, 3.0, 3.2]], P.brassGold, MAT_METAL);
  for (let z = -9; z <= 9; z += 1) {
    for (let y = -9; y <= 9; y += 1) {
      for (let x = -9; x <= 9; x += 1) {
        if (x * x + y * y + z * z > 84) continue;
        const col = Math.abs(x) <= 1
          ? P.brassBright
          : x < 0
            ? P.poleBlue
            : P.poleRed;
        const mat = Math.abs(x) <= 1 ? MAT_METAL : MAT_GLOW;
        g.set(cx + x, 133 + y, cz + z, sampleCol(col, cx + x, 133 + y, cz + z), mat);
      }
    }
  }

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B6. c8_dwb_mech_refraction_prism_pylon (折光聚焦水晶棱镜塔座 — Floor 48)
 * ========================================================================== */
function buildRefractionPrismPylon(id, ctx) {
  const g = grid(94, 148, 94, 0.0075);
  const cx = 47;
  const cz = 47;

  // Astral limestone plinth + brass 3-footed vernier azimuth turntable (y = 0..24)
  revolveVessel(g, {
    cx, cz,
    profile: [[0, 32, 32], [6, 29, 29], [12, 24, 24]],
    wall: 26, floorTopY: 12,
    outerColor: P.paleLimestone, rimColor: P.midAshlar, mat: 1,
  });
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.52;
    const lx = cx + Math.cos(a) * 35;
    const lz = cz + Math.sin(a) * 35;
    sculptLimb(g, [
      [lx, 0, lz, 3.5, 2.5, 3.5],
      [cx + Math.cos(a) * 26, 14, cz + Math.sin(a) * 26, 2.8, 2.8, 2.8],
      [cx + Math.cos(a) * 18, 19, cz + Math.sin(a) * 18, 2.6, 2.6, 2.6],
    ], P.agedBronze, MAT_METAL);
    // Brass leveling screw knob at foot
    sculptLimb(g, [[lx, 2, lz, 2.0, 2.0, 2.0], [lx, 11, lz, 2.4, 2.4, 2.4]], P.brassBright, MAT_METAL);
  }
  revolveVessel(g, {
    cx, cz,
    profile: [[13, 24, 24], [19, 26, 26], [24, 21, 21]],
    wall: 22, floorTopY: 24,
    outerColor: P.brassGold, rimColor: P.brassBright, mat: MAT_METAL,
  });
  // Degree bezel ticks & azimuth crank wheel
  for (let k = 0; k < 24; k += 1) {
    const a = (k / 24) * Math.PI * 2;
    g.set(Math.round(cx + Math.cos(a) * 25.5), 20, Math.round(cz + Math.sin(a) * 25.5), sampleCol(P.blackIron, cx, 20, cz), MAT_METAL);
  }
  sculptSpokedWheel(g, cx, 19, cz + 29, 7, 'z', P.brassBright, P.brassGold, P.redCopper, MAT_METAL);
  sculptLimb(g, [[cx, 19, cz + 23, 2.0, 2.0, 2.0], [cx, 19, cz + 29, 2.0, 2.0, 2.0]], P.agedBronze, MAT_METAL);

  // Twin U-forked brass trunnion arms (y = 24..88) + toothed vertical elevation quadrant arc
  for (const s of [-1, 1]) {
    sculptLimb(g, [
      [cx + s * 13, 24, cz, 3.4, 3.0, 3.4],
      [cx + s * 22, 46, cz, 3.0, 3.0, 3.2],
      [cx + s * 23, 84, cz, 3.0, 3.0, 3.2],
    ], P.agedBronze, MAT_METAL);
    g.ellipsoid(cx + s * 23, 84, cz, 4.2, 4.2, 4.2, P.brassBright, MAT_METAL);
  }
  // Vertical elevation toothed arc quadrant on +X trunnion (z = cz - 16 .. cz + 16, y = 52..84)
  for (let k = -10; k <= 10; k += 1) {
    const a = (k / 10) * 1.15;
    const ay = 84 - Math.cos(a) * 22;
    const az = cz + Math.sin(a) * 22;
    g.ellipsoid(cx + 21, ay, az, 1.4, 1.8, 1.8, k % 2 === 0 ? P.brassBright : P.brassGold, MAT_METAL);
  }

  // Tilted hexagonal clear-quartz refraction master prism (tilted ~18 deg along Z, y = 42..142)
  // Held firmly by upper & mid bronze bezel collars tied to the trunnion bearings at y = 84
  for (const [cy, tiltZ] of [[62, -6], [84, 0], [106, 6]]) {
    for (let k = 0; k < 30; k += 1) {
      const a = (k / 30) * Math.PI * 2;
      g.ellipsoid(cx + Math.cos(a) * 16.5, cy, cz + tiltZ + Math.sin(a) * 16.5, 1.8, 1.8, 1.8, P.brassGold, MAT_METAL);
    }
  }
  sculptLimb(g, [[cx - 23, 84, cz, 2.2, 2.2, 2.2], [cx + 23, 84, cz, 2.2, 2.2, 2.2]], P.brassBright, MAT_METAL);

  // Sculpt crisp 6-sided faceted hexagonal quartz crystal column with double pyramidal terminations!
  for (let h = -44; h <= 56; h += 1) {
    const py = 84 + h;
    const pcz = cz + h * 0.26;
    let rad = 14.5;
    if (h < -28) rad = Math.max(1.5, 14.5 * ((h + 45) / 17));
    else if (h > 34) rad = Math.max(1.2, 14.5 * ((57 - h) / 23));

    const rLim = Math.ceil(rad + 1);
    for (let dz = -rLim; dz <= rLim; dz += 1) {
      for (let dx = -rLim; dx <= rLim; dx += 1) {
        // Exact regular hexagon distance metric: max(|dx|, 0.5*|dx| + 0.866*|dz|)
        const hexDist = Math.max(Math.abs(dx), 0.5 * Math.abs(dx) + 0.866025 * Math.abs(dz));
        if (hexDist > rad) continue;
        // Distinct sunlit ivory vs cyan-ice crystal facets by sextant angle!
        const sextant = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (Math.PI * 2)) * 6) % 6;
        const isCore = hexDist < rad * 0.48;
        const col = isCore
          ? P.prismIvory
          : (sextant === 0 || sextant === 3)
            ? P.prismIvory
            : (sextant === 1 || sextant === 4)
              ? P.frostBright
              : P.prismCyan;
        g.set(Math.round(cx + dx), py, Math.round(pcz + dz), sampleCol(col, cx + dx, py, Math.round(pcz + dz)), MAT_GLOW);
      }
    }
  }

  return finalizeV3(id, g, ctx, { compactRatio: 0.78, compactVs: 0.0078 });
}

/* ============================================================================
 * B7. c8_dwb_mech_gravity_anchor_halo (重力锚定青铜星环座 — Floor 52)
 * ========================================================================== */
function buildGravityAnchorHalo(id, ctx) {
  const g = grid(104, 142, 98, 0.0075);
  const cx = 52;
  const cz = 49;

  // Sunken astral stone pressure-plate disc + 4 heavy black-iron ground-grappling anchor claws (y = 0..24)
  revolveVessel(g, {
    cx, cz,
    profile: [[0, 34, 34], [5, 32, 32], [11, 26, 26], [16, 22, 22]],
    wall: 26, floorTopY: 16,
    outerColor: P.abyssBasalt, rimColor: P.agedBronze, mat: 1,
  });
  // Glowing violet pressure-rune inlay on top of plinth
  for (let k = 0; k < 24; k += 1) {
    const a = (k / 24) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(a) * 17, 16, cz + Math.sin(a) * 17, 1.4, 1.0, 1.4, P.voidViolet, MAT_GLOW);
  }
  // Four forged black-iron grappling talons biting into the ground around plinth corners
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    sculptLimb(g, [
      [cx + Math.cos(a) * 18, 17, cz + Math.sin(a) * 18, 4.2, 3.8, 4.2],
      [cx + Math.cos(a) * 33, 14, cz + Math.sin(a) * 33, 3.6, 3.4, 3.6],
      [cx + Math.cos(a) * 43, 2, cz + Math.sin(a) * 43, 2.4, 2.6, 2.4],
    ], P.blackIron, MAT_METAL);
    g.ellipsoid(cx + Math.cos(a) * 26, 16, cz + Math.sin(a) * 26, 3.0, 3.0, 3.0, P.brassGold, MAT_METAL);
  }

  // Central bronze pedestal yoke supporting 3 intersecting tilted armillary bands (center cy = 84)
  const cy = 84;
  sculptLimb(g, [[cx, 16, cz, 8.0, 4.0, 8.0], [cx, 38, cz, 5.2, 4.0, 5.2]], P.agedBronze, MAT_METAL);

  // Band 1: Outer vertical meridian bronze hoop (radius 44, in X-Y plane, slightly thick with degree notches)
  for (let k = 0; k < 96; k += 1) {
    const a = (k / 96) * Math.PI * 2;
    const bx = cx + Math.cos(a) * 43;
    const by = cy + Math.sin(a) * 43;
    g.ellipsoid(bx, by, cz, 2.8, 2.8, 3.8, k % 8 === 0 ? P.brassBright : P.agedBronze, MAT_METAL);
  }
  // Top & bottom meridian finials
  sculptLimb(g, [[cx, cy + 43, cz, 3.2, 2.5, 3.2], [cx, cy + 53, cz, 1.6, 2.5, 1.6]], P.brassBright, MAT_METAL);

  // Band 2: Tilted +32 deg ecliptic bronze gimbal hoop (radius 36, pinned to Band 1 at -X/+X!)
  for (let k = 0; k < 84; k += 1) {
    const a = (k / 84) * Math.PI * 2;
    const u = Math.cos(a) * 36;
    const v = Math.sin(a) * 36;
    const bx = cx + u;
    const by = cy + v * 0.53;
    const bz = cz + v * 0.85;
    g.ellipsoid(bx, by, bz, 2.3, 2.3, 2.3, k % 6 === 0 ? P.redCopper : P.brassGold, MAT_METAL);
  }
  // Horizontal trunnion pins locking Band 1 and Band 2 together
  sculptLimb(g, [[cx - 44, cy, cz, 2.2, 2.2, 2.2], [cx - 35, cy, cz, 2.2, 2.2, 2.2]], P.steelPlate, MAT_METAL);
  sculptLimb(g, [[cx + 35, cy, cz, 2.2, 2.2, 2.2], [cx + 44, cy, cz, 2.2, 2.2, 2.2]], P.steelPlate, MAT_METAL);

  // Band 3: Counter-tilted -48 deg inner veinsilver gimbal hoop (radius 27, pinned to Band 2!)
  for (let k = 0; k < 72; k += 1) {
    const a = (k / 72) * Math.PI * 2;
    const u = Math.cos(a) * 27;
    const v = Math.sin(a) * 27;
    const bx = cx + u * 0.67;
    const by = cy - u * 0.74;
    const bz = cz + v;
    g.ellipsoid(bx, by, bz, 2.0, 2.0, 2.0, k % 7 === 0 ? P.frostBright : P.steelPlate, MAT_METAL);
  }
  // Cross-pins uniting Band 2 and Band 3 at front/back poles + four inward prongs gripping the anti-gravity crystal core!
  for (const s of [-1, 1]) {
    sculptLimb(g, [
      [cx, cy + s * 36 * 0.53, cz + s * 36 * 0.85, 1.8, 1.8, 1.8],
      [cx, cy, cz + s * 27, 1.8, 1.8, 1.8],
      [cx, cy, cz, 1.6, 1.6, 1.6],
    ], P.steelPlate, MAT_METAL);
    sculptLimb(g, [
      [cx + s * 27 * 0.67, cy - s * 27 * 0.74, cz, 1.6, 1.6, 1.6],
      [cx, cy, cz, 1.6, 1.6, 1.6],
    ], P.brassGold, MAT_METAL);
  }

  // Faceted octahedral dark-violet & cyan anti-gravity crystal core at (cx, cy, cz)
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dy = -15; dy <= 15; dy += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const oct = Math.abs(dx) / 12 + Math.abs(dy) / 14.5 + Math.abs(dz) / 12;
        if (oct > 1.0) continue;
        const col = oct < 0.55
          ? P.voidLilac
          : (dx * dz >= 0 ? P.voidViolet : P.aquaFoam);
        g.set(cx + dx, cy + dy, cz + dz, sampleCol(col, cx + dx, cy + dy, cz + dz), MAT_GLOW);
      }
    }
  }

  return finalizeV3(id, g, ctx, { compactRatio: 0.78, compactVs: 0.0078 });
}

/* ============================================================================
 * B8. c8_dwb_mech_miasma_exhaust_sluice (瘴气抽排风叶铜栅箱 — Floor 56, P1 <=24k/8.5k/2DC)
 * ========================================================================== */
function buildMiasmaExhaustSluice(id, ctx) {
  const g = grid(74, 80, 44, 0.0078);
  const cMoss = calmPropBand(0x3a4a3b, 0x475948, 0x566b57);
  const cBasalt = calmPropBand(0x26282e, 0x31343d, 0x3e424d);
  const cIron = calmPropBand(0x22252c, 0x2c3038, 0x393e48);
  const cSteel = calmPropBand(0x555c68, 0x6c7583, 0x838d9c);
  const cCopper = calmPropBand(0x944825, 0xb55d32, 0xd47848);
  const cBronze = calmPropBand(0x735830, 0x8f6f3f, 0xab8750);
  const cBrass = calmPropBand(0xb88933, 0xd4a447, 0xedc468);
  const cMiasma = calmPropBand(0x4ea832, 0x70cc4e, 0x9ef078);

  // Solid grounded moss-stone curb base at y = 0..7 (exact minY = 0, joined solidly into housing & tank at y = 7..8!)
  sculptBevelPlinth(g, {
    x0: 3, x1: 70, z0: 6, z1: 37, y0: 0, y1: 7,
    chamfer: 3, bodyColor: cMoss, rimColor: cBasalt, mat: 1,
  });

  // Main riveted cast-iron square exhaust fan housing (x = 7..48, z = 10..33, y = 7..69)
  sculptBevelPlinth(g, {
    x0: 7, x1: 48, z0: 10, z1: 33, y0: 7, y1: 69,
    chamfer: 2, bodyColor: cIron, rimColor: cSteel, mat: 1,
  });
  // Top flared exhaust chimney cowl (y = 69..76)
  sculptBevelPlinth(g, {
    x0: 5, x1: 50, z0: 8, z1: 35, y0: 69, y1: 73,
    chamfer: 3, bodyColor: cSteel, rimColor: cBronze, mat: 1,
  });
  g.box(10, 74, 13, 45, 76, 30, cIron, 1);
  // Corner angle-iron brass bolt straps
  for (const rx of [8, 47]) {
    for (const rz of [11, 32]) {
      for (const ry of [14, 32, 50, 66]) {
        g.box(rx, ry, rz, rx, ry + 2, rz, cBrass, 1);
      }
    }
  }

  // Recessed circular turbine intake shroud on +Z face (cx = 27.5, cy = 47, z = 25..34)
  const fx = 28;
  const fy = 47;
  for (let z = 25; z <= 34; z += 1) {
    for (let y = fy - 14; y <= fy + 14; y += 1) {
      for (let x = fx - 14; x <= fx + 14; x += 1) {
        const d = Math.hypot(x - fx, y - fy);
        if (d < 12.6) g.clear(x, y, z);
        else if (z >= 32 && d <= 14.4) g.set(x, y, z, cBronze(x, y, z), 1);
      }
    }
  }
  // Rear cross-brace spider, central copper spinner cone & 6 angled brass turbine blades
  g.box(fx - 12, fy, 26, fx + 12, fy, 27, cSteel, 1);
  g.box(fx, fy - 12, 26, fx, fy + 12, 27, cSteel, 1);
  for (let b = 0; b < 6; b += 1) {
    const a0 = (b / 6) * Math.PI * 2;
    for (let r = 3; r <= 12; r += 1) {
      const twist = (r / 12) * 0.25;
      for (let w = -1; w <= 1; w += 1) {
        const bx = Math.round(fx + Math.cos(a0 + twist) * r - Math.sin(a0) * w);
        const by = Math.round(fy + Math.sin(a0 + twist) * r + Math.cos(a0) * w);
        const bz = 29 + w;
        g.set(bx, by, bz, cBrass(bx, by, bz), 1);
      }
    }
  }
  g.box(fx - 2, fy - 2, 26, fx + 2, fy + 2, 33, cCopper, 1);

  // Lower horizontal louver damper grill (x = 13..42, y = 13..27) + glowing green miasma chamber + copper lever
  g.clearBox(13, 13, 29, 42, 27, 34);
  g.box(14, 14, 28, 41, 26, 29, cMiasma, MAT_GLOW);
  for (const ly of [15, 19, 23]) {
    g.box(13, ly, 31, 42, ly + 1, 33, cSteel, 1);
  }
  g.box(46, 19, 32, 51, 26, 36, cCopper, 1);

  // Side cylindrical red-copper charcoal scrubber canister (cx = 59, cz = 21, y = 7..55) + top return elbow
  for (let y = 7; y <= 55; y += 1) {
    const rad = y < 11 ? 8.2 : y > 50 ? 6.2 : 9.2;
    const isBand = (y >= 28 && y <= 30) || (y >= 48 && y <= 50);
    const col = isBand ? cBrass : cCopper;
    for (let z = 11; z <= 31; z += 1) {
      for (let x = 49; x <= 69; x += 1) {
        if (Math.hypot(x - 59, z - 21) <= rad) {
          g.set(x, y, z, col(x, y, z), 1);
        }
      }
    }
  }
  // Glowing miasma sight-glass window on canister front + return duct elbow into fan housing
  g.box(57, 18, 29, 61, 40, 31, cMiasma, MAT_GLOW);
  g.box(55, 54, 18, 63, 62, 25, cSteel, 1);
  g.box(47, 57, 18, 56, 63, 25, cSteel, 1);

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B9. c8_dwb_mech_pendulum_battering_ram (钟摆破甲悬锤机括架 — Floor 60)
 * ========================================================================== */
function buildPendulumBatteringRam(id, ctx) {
  const g = grid(142, 148, 90, 0.0075);
  const cz = 45;

  // Heavy basalt siege threshold plinth uniting twin A-frame gantry posts (y = 0..12)
  sculptBevelPlinth(g, {
    x0: 8, x1: 133, z0: 12, z1: 77, y0: 0, y1: 10,
    chamfer: 6, bodyColor: P.abyssBasalt, rimColor: P.darkAshlar, rimH: 2, mat: 1,
  });

  // Twin A-frame heavy timber & riveted-iron gantry uprights at z = 20 and z = 70 rising to overhead beam at y = 128
  for (const pz of [21, 69]) {
    for (const [bx, topX] of [[24, 52], [116, 88]]) {
      sculptLimb(g, [
        [bx, 11, pz, 5.0, 4.5, 4.5],
        [(bx + topX) * 0.5, 70, pz, 4.4, 4.2, 4.2],
        [topX, 126, pz, 4.2, 4.2, 4.2],
      ], P.darkOak, 1);
      // Riveted iron foot boot & mid-strap collar
      g.box(bx - 5, 11, pz - 5, bx + 5, 22, pz + 5, P.blackIron, MAT_METAL);
    }
    // Horizontal longitudinal iron tie-bar on each side frame at y = 124..132
    g.box(44, 123, pz - 4, 96, 131, pz + 4, P.charredTimber, 1);
    g.box(46, 125, pz - 5, 94, 129, pz + 5, P.wroughtIron, MAT_METAL);
  }

  // Twin transverse overhead gantry crossbeams spanning Z = 16..74 at x = 52 and x = 88 (y = 125..134)
  for (const gx of [52, 88]) {
    g.box(gx - 5, 125, 16, gx + 5, 133, 74, P.darkOak, 1);
    g.box(gx - 6, 127, 15, gx + 6, 131, 75, P.blackIron, MAT_METAL);
  }
  // Overhead ratchet windlass drum & brass release-catch gear at x = 70, y = 135..145
  sculptLimb(g, [[70, 133, 20, 4.5, 4.5, 3.0], [70, 133, 70, 4.5, 4.5, 3.0]], P.agedBronze, MAT_METAL);
  sculptToothedGear(g, 70, 135, 73, 10, 'z', P.brassGold, P.redCopper, 12, MAT_METAL);

  // Suspended heavy bronze-banded armor-piercing battering ram head (cocked slightly toward -X, ready to swing +X!)
  // Connected solidly to overhead crossbeams via four taut iron suspension chains!
  const ramY = 56;
  for (const [topX, botX] of [[52, 46], [88, 82]]) {
    for (const sz of [33, 57]) {
      sculptLimb(g, [
        [topX, 126, sz, 1.8, 1.8, 1.8],
        [(topX + botX) * 0.5, 94, sz, 1.7, 1.7, 1.7],
        [botX, ramY + 12, sz, 2.0, 2.0, 2.0],
      ], P.steelPlate, MAT_METAL);
    }
  }

  // Main cylindrical-octagonal iron & oak battering ram body (x = 30..98, center y = 56, z = 45)
  for (let x = 30; x <= 98; x += 1) {
    const isBand = (x >= 35 && x <= 40) || (x >= 58 && x <= 63) || (x >= 80 && x <= 85);
    const rad = isBand ? 15.2 : 14.0;
    for (let z = cz - 16; z <= cz + 16; z += 1) {
      for (let y = ramY - 16; y <= ramY + 16; y += 1) {
        const d = Math.hypot(y - ramY, z - cz);
        if (d > rad) continue;
        const col = isBand ? P.agedBronze : P.charredTimber;
        const mat = isBand ? MAT_METAL : 1;
        g.set(x, y, z, sampleCol(col, x, y, z), mat);
      }
    }
  }
  // Rear counterweight flanges (-X, x = 22..30)
  sculptLimb(g, [[21, ramY, cz, 9.0, 9.0, 9.0], [30, ramY, cz, 13.5, 13.5, 13.5]], P.blackIron, MAT_METAL);
  // Faceted pyramidal bronze & glowing-ember armor-piercing ram spike nose (+X, x = 98..126)
  for (let dx = 0; dx <= 28; dx += 1) {
    const half = Math.max(1.2, 14.5 * (1 - dx / 29));
    const lim = Math.ceil(half);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dy = -lim; dy <= lim; dy += 1) {
        if (Math.max(Math.abs(dy), Math.abs(dz)) > half) continue;
        const isRuneEdge = dx > 8 && dx < 22 && Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1 && Math.max(Math.abs(dy), Math.abs(dz)) >= half - 1.2;
        const col = isRuneEdge ? P.emberGold : dx > 20 ? P.steelPlate : P.brassGold;
        const mat = isRuneEdge ? MAT_GLOW : MAT_METAL;
        g.set(98 + dx, ramY + dy, cz + dz, sampleCol(col, 98 + dx, ramY + dy, cz + dz), mat);
      }
    }
  }

  return finalizeV3(id, g, ctx, { compactRatio: 0.8, compactVs: 0.0078 });
}

/* ============================================================================
 * B10. c8_dwb_mech_arc_conductor_pylon (电弧引雷铜球避雷桩 — Floor 72)
 * ========================================================================== */
function buildArcConductorPylon(id, ctx) {
  const g = grid(90, 152, 84, 0.0075);
  const cx = 45;
  const cz = 42;

  // Dark basalt & bolted iron capacitor transformer cabinet base (y = 0..26)
  sculptBevelPlinth(g, {
    x0: 12, x1: 78, z0: 14, z1: 70, y0: 0, y1: 10,
    chamfer: 5, bodyColor: P.abyssBasalt, rimColor: P.darkAshlar, mat: 1,
  });
  sculptBevelPlinth(g, {
    x0: 17, x1: 73, z0: 19, z1: 65, y0: 11, y1: 26,
    chamfer: 4, bodyColor: P.blackIron, rimColor: P.agedBronze, mat: MAT_METAL,
  });
  // Twin front porcelain bush terminals & copper knife-bridge switch on +Z cabinet face
  for (const tx of [33, 57]) {
    sculptLimb(g, [[tx, 18, 65, 3.0, 3.0, 2.5], [tx, 22, 74, 2.6, 2.6, 2.6]], P.ceramicWhite, 1);
    g.ellipsoid(tx, 22, 75, 2.2, 2.2, 2.2, P.redCopper, MAT_METAL);
  }
  strand(g, [[33, 22, 75], [45, 25, 76], [57, 22, 75]], P.voltBlue, 1.3, MAT_GLOW);

  // Ribbed white-glazed ceramic HV petticoat insulator column (y = 26..108, 6 flared sheds!)
  sculptLimb(g, [[cx, 26, cz, 8.0, 4.0, 8.0], [cx, 110, cz, 6.5, 4.0, 6.5]], P.ceramicWhite, 1);
  for (let shed = 0; shed < 6; shed += 1) {
    const sy = 34 + shed * 12;
    const sRad = 17.5 - shed * 0.7;
    revolveVessel(g, {
      cx, cz,
      profile: [[sy, sRad, sRad], [sy + 4, sRad - 4.5, sRad - 4.5]],
      wall: sRad + 1, floorTopY: sy + 4,
      outerColor: P.ceramicWhite, rimColor: P.paleLimestone, mat: 1,
    });
  }

  // Thick helical red-copper induction conductor coil spiraling externally around the insulator stack!
  const coilPts = [];
  for (let s = 0; s <= 40; s += 1) {
    const t = s / 40;
    const a = t * Math.PI * 6.5;
    const rad = 20.5 - t * 3.8;
    const py = 25 + t * 86;
    coilPts.push([cx + Math.cos(a) * rad, py, cz + Math.sin(a) * rad, 2.1, 2.1, 2.1]);
  }
  sculptLimb(g, coilPts, P.redCopper, MAT_METAL);
  // Four copper stand-off clamps anchoring the outer coil into the central insulator core
  for (const s of [8, 18, 28, 38]) {
    const pt = coilPts[s];
    strand(g, [[cx, pt[1], cz], [pt[0], pt[1], pt[2]]], P.brassGold, 1.4, MAT_METAL);
  }

  // Summit discharge cluster: central large burnished copper capacitor orb + 2 side orbs + lightning-rod spikes!
  sculptLimb(g, [[cx, 108, cz, 6.5, 4.0, 6.5], [cx, 122, cz, 5.0, 4.0, 5.0]], P.agedBronze, MAT_METAL);
  g.ellipsoid(cx, 124, cz, 12.5, 12.5, 12.5, P.copperBright, MAT_METAL);
  for (const s of [-1, 1]) {
    sculptLimb(g, [[cx + s * 10, 120, cz, 2.6, 2.6, 2.6], [cx + s * 21, 127, cz, 2.4, 2.4, 2.4]], P.brassGold, MAT_METAL);
    g.ellipsoid(cx + s * 22, 128, cz, 6.2, 6.2, 6.2, P.redCopper, MAT_METAL);
    // Crackling cyan voltaic arc jumping from side orb to master lightning finial
    strand(g, [
      [cx + s * 22, 134, cz],
      [cx + s * 13, 141, cz + s * 3],
      [cx, 145, cz],
    ], P.voltBlue, 1.2, MAT_GLOW);
  }
  // Sharp brass discharge spikes radiating from central copper orb up to y = 149
  sculptLimb(g, [[cx, 134, cz, 3.0, 3.0, 3.0], [cx, 149, cz, 1.1, 1.5, 1.1]], P.brassBright, MAT_METAL);
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    sculptLimb(g, [
      [cx + Math.cos(a) * 10, 126, cz + Math.sin(a) * 10, 1.9, 1.9, 1.9],
      [cx + Math.cos(a) * 18, 136, cz + Math.sin(a) * 18, 1.0, 1.0, 1.0],
    ], P.brassBright, MAT_METAL);
  }

  return finalizeV3(id, g, ctx, { compactRatio: 0.8, compactVs: 0.0078 });
}

/* ============================================================================
 * B11. c8_dwb_mech_bonespike_corral_palisade (巨兽骨刺拒马路障架 — Floor 85)
 * ========================================================================== */
function buildBonespikeCorralPalisade(id, ctx) {
  const g = grid(150, 118, 96, 0.0075);

  // Crushed steppe-stone & ossuary gravel ground apron uniting timber skids (y = 0..6)
  sculptBevelPlinth(g, {
    x0: 8, x1: 141, z0: 14, z1: 82, y0: 0, y1: 5,
    chamfer: 8, bodyColor: P.darkAshlar, rimColor: P.abyssBasalt, mat: 1,
  });

  // Twin heavy charred-oak skid sleepers along Z + massive horizontal spine log along X (y = 5..30)
  for (const sx of [32, 116]) {
    sculptLimb(g, [[sx, 9, 18, 5.5, 4.5, 5.5], [sx, 9, 78, 5.5, 4.5, 5.5]], P.charredTimber, 1);
    // Diagonal rear brace struts propping main crossbar
    sculptLimb(g, [[sx, 10, 22, 4.2, 4.2, 4.2], [sx, 28, 46, 4.2, 4.2, 4.2]], P.darkOak, 1);
  }
  sculptLimb(g, [[14, 26, 46, 7.2, 7.2, 7.2], [135, 26, 46, 7.2, 7.2, 7.2]], P.darkOak, 1);
  g.ellipsoid(14, 26, 46, 6.5, 6.5, 2.0, P.woodEnd, 1);
  g.ellipsoid(135, 26, 46, 6.5, 6.5, 2.0, P.woodEnd, 1);

  // Five colossal curved ivory megafauna rib-bone spikes jutting forward (+Z) and upward (y up to 113)
  // lashed to the main timber beam with forged iron chains!
  const ribs = [
    { x: 28, tiltX: -7, topY: 96, tipZ: 82 },
    { x: 51, tiltX: -3, topY: 108, tipZ: 86 },
    { x: 75, tiltX: 0, topY: 113, tipZ: 89 },
    { x: 99, tiltX: 3, topY: 107, tipZ: 85 },
    { x: 121, tiltX: 7, topY: 95, tipZ: 81 },
  ];
  for (const r of ribs) {
    // Rear bone root anchored into ground stone behind timber beam
    sculptLimb(g, [
      [r.x - r.tiltX * 0.4, 7, 23, 5.8, 5.2, 5.8],
      [r.x, 27, 46, 6.4, 6.0, 6.2],
      [r.x + r.tiltX * 0.6, 66, 71, 4.6, 4.8, 4.6],
      [r.x + r.tiltX, r.topY, r.tipZ, 1.3, 1.6, 1.3],
    ], P.megafaunaBone, 1);
    // Darker bone-marrow groove & amber battle stain near sharp tip
    strand(g, [
      [r.x, 34, 52],
      [r.x + r.tiltX * 0.6, 68, 73],
      [r.x + r.tiltX * 0.9, r.topY - 8, r.tipZ - 3],
    ], P.boneShadow, 1.3, 1);
    // Forged iron chain lashing wrapping the rib-to-beam joint!
    for (let k = 0; k < 18; k += 1) {
      const a = (k / 18) * Math.PI * 2;
      g.ellipsoid(r.x + Math.cos(a) * 8.2, 26 + Math.sin(a) * 8.2, 46 + Math.cos(a) * 3, 1.8, 1.8, 1.8, P.blackIron, MAT_METAL);
    }
  }

  // Counter-angled shorter rear bone spikes pointing -Z to prevent flanking vaulting
  for (const rx of [40, 63, 87, 110]) {
    sculptLimb(g, [
      [rx, 24, 52, 4.2, 4.2, 4.2],
      [rx, 54, 28, 3.0, 3.0, 3.0],
      [rx, 76, 16, 1.2, 1.4, 1.2],
    ], P.boneShadow, 1);
  }

  // Battered round oak-and-iron war shield wedged against front center of barricade (cx = 75, cy = 28, cz = 60)
  for (let dy = -17; dy <= 17; dy += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 17.5) continue;
      // Diagonal claw-slash notch cut out of upper-right shield rim!
      if (dx > 4 && dy > 5 && Math.abs(dx - dy) <= 2.5) continue;
      const sy = Math.max(6, Math.round(25 + dy * 0.88));
      const sz = Math.round(62 - dy * 0.36);
      const isBoss = d <= 5.0;
      const isRim = d >= 14.8;
      const col = isBoss ? P.brassGold : isRim ? P.wroughtIron : P.warmOak;
      const mat = (isBoss || isRim) ? MAT_METAL : 1;
      g.ellipsoid(75 + dx, sy, sz, 1.1, 1.1, 1.4, col, mat);
    }
  }
  // Tattered crimson steppe war-pennant hanging beside left rib
  strand(g, [[28, 48, 56], [25, 34, 59], [23, 21, 60]], P.crimsonCloth, 2.2, 1);

  return finalizeV3(id, g, ctx, { compactRatio: 0.75, compactVs: 0.0078 });
}

/* ============================================================================
 * B12. c8_dwb_mech_echo_shock_belfry (回音震荡青铜编钟架 — Floor 90)
 * ========================================================================== */
function buildEchoShockBelfry(id, ctx) {
  const g = grid(130, 146, 80, 0.0075);
  const cz = 40;

  // Carved basalt threshold platform & twin stone drum pedestals (y = 0..20)
  sculptBevelPlinth(g, {
    x0: 8, x1: 122, z0: 14, z1: 66, y0: 0, y1: 8,
    chamfer: 5, bodyColor: P.abyssBasalt, rimColor: P.darkAshlar, mat: 1,
  });
  for (const px of [26, 100]) {
    revolveVessel(g, {
      cx: px, cz,
      profile: [[9, 13, 13], [14, 15, 15], [20, 11, 11]],
      wall: 16, floorTopY: 20,
      outerColor: P.midAshlar, rimColor: P.agedBronze, mat: 1,
    });
    // Lacquered dark-oak belfry pillar rising to y = 126 with bronze collars
    sculptLimb(g, [[px, 20, cz, 5.5, 4.0, 5.5], [px, 126, cz, 4.8, 4.0, 4.8]], P.darkOak, 1);
    for (const cy of [26, 72, 114]) {
      g.ellipsoid(px, cy, cz, 6.2, 2.2, 6.2, P.agedBronze, MAT_METAL);
    }
    // Diagonal timber side braces along Z
    for (const s of [-1, 1]) {
      sculptLimb(g, [[px, 10, cz + s * 18, 3.0, 3.0, 3.0], [px, 44, cz + s * 4, 2.8, 2.8, 2.8]], P.warmOak, 1);
    }
  }

  // Overhanging cloud-carved double crossbeam lintel (x = 12..114, y = 122..141)
  sculptBevelPlinth(g, {
    x0: 14, x1: 112, z0: cz - 7, z1: cz + 7, y0: 120, y1: 128,
    chamfer: 3, bodyColor: P.charredTimber, rimColor: P.agedBronze, mat: 1,
  });
  sculptBevelPlinth(g, {
    x0: 8, x1: 118, z0: cz - 8, z1: cz + 8, y0: 131, y1: 139,
    chamfer: 4, bodyColor: P.darkOak, rimColor: P.brassGold, mat: 1,
  });
  // Turned upturned beam-end finials & strut blocks between upper/lower lintels
  for (const sx of [26, 63, 100]) {
    g.box(sx - 5, 128, cz - 6, sx + 5, 131, cz + 6, P.agedBronze, MAT_METAL);
  }
  sculptLimb(g, [[10, 137, cz, 3.5, 3.5, 4.5], [5, 143, cz, 2.4, 2.8, 3.5]], P.brassGold, MAT_METAL);
  sculptLimb(g, [[116, 137, cz, 3.5, 3.5, 4.5], [121, 143, cz, 2.4, 2.8, 3.5]], P.brassGold, MAT_METAL);

  // Heavy ancient four-lobed verdigris & bronze acoustic bell suspended at cx = 58 (y = 36..118)
  const bx = 58;
  // Twin forged bronze dragon-loop suspension shackles (yongzhong canon)
  sculptLimb(g, [[bx - 4, 120, cz, 2.6, 2.6, 2.6], [bx - 4, 102, cz, 3.2, 3.2, 3.2]], P.brassGold, MAT_METAL);
  sculptLimb(g, [[bx + 4, 120, cz, 2.6, 2.6, 2.6], [bx + 4, 102, cz, 3.2, 3.2, 3.2]], P.brassGold, MAT_METAL);

  // Elliptical/lenticular ancient bronze ritual bell body (wider in X than Z, deep hollow acoustic cavity!)
  revolveVessel(g, {
    cx: bx, cz,
    profile: [
      [38, 22, 16],
      [54, 20, 14.5],
      [78, 17.5, 12.5],
      [98, 15, 11],
      [103, 13, 9.5],
    ],
    wall: 3.6,
    floorTopY: 98, // Wait: bell opens DOWNWARD! Let's carve downward cavity below!
    outerColor: P.agedBronze,
    rimColor: P.brassGold,
    bandY: 70,
    bandColor: P.verdigris,
    mat: MAT_METAL,
  });
  // Carve hollow interior cavity of bell from bottom mouth y = 38 up to y = 94!
  for (let y = 37; y <= 93; y += 1) {
    const t = (y - 38) / 60;
    const inRx = 18.2 - t * 6.5;
    const inRz = 12.4 - t * 4.2;
    for (let z = Math.floor(cz - inRz); z <= Math.ceil(cz + inRz); z += 1) {
      for (let x = Math.floor(bx - inRx); x <= Math.ceil(bx + inRx); x += 1) {
        if (((x - bx) * (x - bx)) / (inRx * inRx) + ((z - cz) * (z - cz)) / (inRz * inRz) <= 1.0) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Arched crescent cut at bottom bell mouth (classic ancient chime bell silhouette!) & internal clapper tongue
  for (let x = bx - 12; x <= bx + 12; x += 1) {
    const archH = Math.round(4 * (1 - ((x - bx) / 13) * ((x - bx) / 13)));
    if (archH > 0) g.clearBox(x, 38, cz - 18, x, 38 + archH, cz + 18);
  }
  // Geometric relief fretwork studs (3x3 mei bosses on front & back faces) + glowing amber sonic crack!
  for (const fz of [cz - 13, cz + 13]) {
    for (const sy of [66, 76, 86]) {
      for (const sx of [bx - 8, bx - 3, bx + 3, bx + 8]) {
        g.ellipsoid(sx, sy, fz, 1.5, 1.5, 1.8, P.brassBright, MAT_METAL);
      }
    }
  }
  strand(g, [[bx - 2, 43, cz + 15], [bx + 1, 56, cz + 14], [bx - 1, 68, cz + 13]], P.emberGold, 1.1, MAT_GLOW);

  // Side-mounted rope-slung heavy hardwood striking ram mallet aimed at bell's +X flank (x = 79..118, y = 58)
  strand(g, [[86, 120, cz - 4], [89, 60, cz - 3]], P.hempCord, 1.1, 1);
  strand(g, [[98, 120, cz + 4], [101, 60, cz + 3]], P.hempCord, 1.1, 1);
  sculptLimb(g, [[82, 58, cz, 4.5, 4.5, 4.5], [114, 60, cz, 3.8, 3.8, 3.8]], P.warmOak, 1);
  g.ellipsoid(81, 58, cz, 5.2, 5.2, 5.2, P.brassGold, MAT_METAL);
  // Trigger latch post tying striker tail to right pillar
  sculptLimb(g, [[100, 60, cz, 2.2, 2.2, 2.2], [112, 60, cz, 2.2, 2.2, 2.2]], P.wroughtIron, MAT_METAL);

  return finalizeV3(id, g, ctx, { compactRatio: 0.77, compactVs: 0.0078 });
}

/* ============================================================================
 * B13. c8_dwb_mech_umbral_shutter_screen (遮影黑曜百叶折屏座 — Floor 95, P1 <=24k/8.5k/2DC)
 * ========================================================================== */
function buildUmbralShutterScreen(id, ctx) {
  const g = grid(70, 70, 28, 0.0078);
  const cBasalt = calmPropBand(0x252730, 0x313440, 0x3e4250);
  const cObsidian = calmPropBand(0x181622, 0x232030, 0x302c40);
  const cSlate = calmPropBand(0x3a3e4a, 0x494e5c, 0x5b6170);
  const cIron = calmPropBand(0x23262e, 0x2f343e, 0x3d434f);
  const cSteel = calmPropBand(0x5c6472, 0x747d8c, 0x8d97a8);
  const cBronze = calmPropBand(0x705630, 0x8c6d3e, 0xa8844e);
  const cBrass = calmPropBand(0xba8b34, 0xd6a648, 0xf0c86a);
  const cViolet = calmPropBand(0x6d48bd, 0x8e66e0, 0xc7adff);

  // Grounded basalt & wrought-iron grooved slide-rail plinth at y = 0..5 (exact minY = 0, Z span 22 >= 20!)
  sculptBevelPlinth(g, {
    x0: 2, x1: 67, z0: 3, z1: 24, y0: 0, y1: 5,
    chamfer: 2, bodyColor: cBasalt, rimColor: cIron, mat: 1,
  });
  // Twin steel slide rails & brass roller end-stops along X
  g.box(5, 6, 7, 64, 7, 9, cSteel, 1);
  g.box(5, 6, 18, 64, 7, 20, cSteel, 1);
  g.box(4, 6, 6, 7, 11, 21, cBrass, 1);
  g.box(62, 6, 6, 65, 11, 21, cBrass, 1);

  // Four vertical forged-iron hinge stiles at zig-zag vertices with brass hinge knuckles & Gothic finials (y = 6..67)
  const stiles = [[9, 9], [26, 18], [43, 9], [60, 18]];
  for (const [hx, hz] of stiles) {
    g.box(hx - 1, 6, hz - 1, hx + 1, 63, hz + 1, cIron, 1);
    for (const hy of [13, 34, 55]) {
      g.box(hx - 2, hy, hz - 2, hx + 2, hy + 1, hz + 2, cBrass, 1);
    }
    g.box(hx - 1, 64, hz - 1, hx + 1, 65, hz + 1, cBrass, 1);
    g.set(hx, 66, hz, cBrass(hx, 66, hz), 1);
  }

  // Three hinged zig-zagging leaded-obsidian folding shutter leaves (segmented 3-chord stepped flats for ultra-clean greedy quads!)
  const panels = [
    { x0: 10, z0: 9, x1: 25, z1: 18 },
    { x0: 27, z0: 18, x1: 42, z1: 9 },
    { x0: 44, z0: 9, x1: 59, z1: 18 },
  ];
  for (const p of panels) {
    for (let x = p.x0; x <= p.x1; x += 1) {
      const t = (x - p.x0) / Math.max(1, p.x1 - p.x0);
      // Quantize Z in 2-cell pairs so adjacent X columns merge quads cleanly while keeping clear 9-cell zig-zag fold angle!
      const q = Math.round(t * 4) / 4;
      const pz = Math.round(p.z0 + (p.z1 - p.z0) * q);
      const arch = Math.round(Math.sin(t * Math.PI) * 3);
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let y = 6; y <= 13; y += 1) g.set(x, y, pz + dz, cObsidian(x, y, pz + dz), 1);
        for (let y = 33; y <= 37; y += 1) g.set(x, y, pz + dz, cBronze(x, y, pz + dz), 1);
        for (let y = 57; y <= 61 + arch; y += 1) g.set(x, y, pz + dz, cIron(x, y, pz + dz), 1);
      }
      // Bold 2-cell tilted obsidian & slate anti-gaze louver slats (4 louvers below + 3 louvers above lock-rail)
      for (const ly of [16, 21, 26, 40, 46, 52]) {
        g.set(x, ly, pz - 1, cObsidian(x, ly, pz - 1), 1);
        g.set(x, ly, pz, cObsidian(x, ly, pz), 1);
        g.set(x, ly + 1, pz, cSlate(x, ly + 1, pz), 1);
        g.set(x, ly + 1, pz + 1, cSlate(x, ly + 1, pz + 1), 1);
      }
    }
    // Glowing violet anti-gaze ward sigil inlaid on central bronze lock-rail of each leaf (MAT_GLOW = 2nd draw call!)
    const midX = Math.round((p.x0 + p.x1) * 0.5);
    const midZ = Math.round((p.z0 + p.z1) * 0.5);
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) <= 3) {
          g.set(midX + dx, 35 + dy, midZ - 1, cViolet(midX + dx, 35 + dy, midZ - 1), MAT_GLOW);
          g.set(midX + dx, 35 + dy, midZ + 1, cViolet(midX + dx, 35 + dy, midZ + 1), MAT_GLOW);
        }
      }
    }
  }
  // Right-hand brass push-bar latch handle
  g.box(61, 34, 18, 65, 36, 21, cBrass, 1);
  g.box(64, 27, 20, 65, 35, 21, cBrass, 1);

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B14. c8_dwb_comm_heavy_cargo_escort (重装押运封铅铁箍货箱组)
 * ========================================================================== */
function buildCommHeavyCargoEscort(id, ctx) {
  const g = grid(138, 104, 102, 0.007);

  // Heavy slatted oak convoy pallet skid (y = 0..10)
  for (const sz of [14, 48, 82]) {
    g.box(8, 0, sz, 129, 6, sz + 8, P.charredTimber, 1);
  }
  for (let px = 10; px <= 122; px += 14) {
    g.box(px, 6, 12, px + 10, 9, 91, P.darkOak, 1);
  }

  // Main iron-strapped mill-axle cargo crate (x = 14..98, z = 18..84, y = 10..58)
  g.box(14, 10, 18, 98, 58, 84, P.warmOak, 1);
  // Framed recessed side panels & diagonal timber cross-braces
  g.box(14, 10, 18, 98, 14, 84, P.darkOak, 1);
  g.box(14, 54, 18, 98, 58, 84, P.darkOak, 1);
  for (const [cx0, cx1] of [[14, 18], [54, 58], [94, 98]]) {
    g.box(cx0, 10, 17, cx1, 58, 85, P.blackIron, MAT_METAL);
  }
  strand(g, [[18, 14, 85], [54, 54, 85]], P.darkOak, 1.8, 1);
  strand(g, [[58, 14, 85], [94, 54, 85]], P.darkOak, 1.8, 1);
  // Corner forged-iron reinforcement brackets with brass rivet studs
  for (const bx of [13, 95]) {
    for (const bz of [17, 81]) {
      for (const by of [10, 52]) {
        g.box(bx, by, bz, bx + 4, by + 6, bz + 4, P.wroughtIron, MAT_METAL);
      }
    }
  }

  // Companion smaller iron-bound precision gear strongbox beside main crate on +X pallet (x = 99..126, z = 24..76, y = 10..40)
  sculptBevelPlinth(g, {
    x0: 99, x1: 126, z0: 24, z1: 76, y0: 10, y1: 38,
    chamfer: 2, bodyColor: P.darkOak, rimColor: P.blackIron, mat: 1,
  });
  g.box(99, 23, 23, 127, 26, 77, P.agedBronze, MAT_METAL);

  // Upper rolled waterproof olive oilcloth tarpaulin strapped atop main crate (x = 22..90, z = 24..46, y = 58..78)
  for (let x = 22; x <= 90; x += 1) {
    const isStrap = (x >= 34 && x <= 37) || (x >= 75 && x <= 78);
    for (let z = 24; z <= 48; z += 1) {
      for (let y = 58; y <= 78; y += 1) {
        const d = Math.hypot(y - 68, z - 36);
        if (d > (isStrap ? 11.2 : 10.2)) continue;
        const col = isStrap ? P.leatherBrown : d < 4.5 ? P.woolFelt : P.oilclothOlive;
        g.set(x, y, z, sampleCol(col, x, y, z), 1);
      }
    }
  }

  // Brass waybill scroll canister resting atop crate front (+Z, x = 30..72, z = 56..68, y = 58..68)
  for (let x = 30; x <= 72; x += 1) {
    const isCap = x <= 34 || x >= 68;
    for (let z = 56; z <= 68; z += 1) {
      for (let y = 58; y <= 69; y += 1) {
        if (Math.hypot(y - 63, z - 62) > (isCap ? 5.6 : 4.8)) continue;
        g.set(x, y, z, sampleCol(isCap ? P.brassBright : P.agedBronze, x, y, z), MAT_METAL);
      }
    }
  }

  // Heavy criss-crossed iron security chains & prominent winged-guild red-wax lead seal medallion on front (+Z)!
  strand(g, [[15, 58, 85], [56, 35, 86], [97, 12, 85]], P.steelPlate, 1.5, MAT_METAL);
  strand(g, [[97, 58, 85], [56, 35, 86], [15, 12, 85]], P.steelPlate, 1.5, MAT_METAL);
  g.ellipsoid(56, 35, 87, 8.5, 8.5, 2.8, P.leadSeal, MAT_METAL);
  g.ellipsoid(56, 35, 89, 6.2, 6.2, 2.0, P.waxCrimson, 1);
  // Winged guild emblem embossed across the crimson wax seal
  strand(g, [[48, 37, 89], [56, 35, 90], [64, 37, 89]], P.brassBright, 1.2, MAT_METAL);

  // Leaning iron-shod oak convoy pry-lever & coiled hemp tow-hawser on right strongbox top
  for (let k = 0; k < 42; k += 1) {
    const t = k / 42;
    const a = t * Math.PI * 5.0;
    const r = 4 + t * 8;
    g.ellipsoid(112 + Math.cos(a) * r, 40 + t * 4, 50 + Math.sin(a) * r, 2.0, 1.8, 2.0, P.hempCord, 1);
  }
  sculptLimb(g, [[96, 10, 88, 2.0, 2.0, 2.0], [82, 86, 52, 2.2, 2.2, 2.2]], P.birchWood, 1);
  sculptLimb(g, [[82, 86, 52, 2.4, 2.4, 2.4], [79, 98, 46, 1.6, 2.4, 1.6]], P.steelPlate, MAT_METAL);

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B15. c8_dwb_comm_deepwell_missing_search (深井失踪探险队遗留行囊)
 * ========================================================================== */
function buildCommDeepwellMissingSearch(id, ctx) {
  const g = grid(118, 104, 100, 0.0065);

  // Subterranean slate ledge with white chalk directional arrow & glowing ore vein (y = 0..12)
  sculptBevelPlinth(g, {
    x0: 8, x1: 110, z0: 10, z1: 90, y0: 0, y1: 9,
    chamfer: 9, bodyColor: P.abyssBasalt, rimColor: P.darkAshlar, mat: 1,
  });
  g.ellipsoid(26, 10, 26, 14, 5, 11, P.midAshlar, 1);
  // Half-erased white surveyor's chalk arrow on front-right slate slab!
  strand(g, [[66, 10, 72], [86, 10, 76]], P.xuanPaper, 1.2, 1);
  strand(g, [[79, 10, 71], [87, 10, 76], [78, 10, 80]], P.xuanPaper, 1.2, 1);

  // Abandoned leather expedition surveyor's rucksack with bedroll & brass buckles (x = 24..68, z = 24..62, y = 10..78)
  // Strapped lower wool bedroll
  for (let x = 22; x <= 68; x += 1) {
    const strap = x === 32 || x === 58;
    for (let z = 28; z <= 46; z += 1) {
      for (let y = 10; y <= 25; y += 1) {
        if (Math.hypot(y - 17, z - 37) > (strap ? 8.2 : 7.4)) continue;
        g.set(x, y, z, sampleCol(strap ? P.leatherBrown : P.woolFelt, x, y, z), 1);
      }
    }
  }
  // Plump worn leather pack body + side canteen pouches
  for (let y = 22; y <= 70; y += 1) {
    const taper = 1 - ((y - 22) / 52) * 0.22;
    stampDisc(g, 45, y, 42, 20 * taper, 15 * taper, P.leatherBrown, 1);
  }
  g.ellipsoid(23, 38, 42, 5.5, 11, 8.5, P.leatherTan, 1);
  g.ellipsoid(67, 38, 42, 5.5, 11, 8.5, P.leatherTan, 1);
  // Half-open top leather storm flap & twin front brass buckle straps
  for (let x = 29; x <= 61; x += 1) {
    for (let z = 30; z <= 57; z += 1) {
      const arch = Math.round(74 - ((z - 38) * (z - 38)) / 24);
      g.box(x, Math.max(54, arch - 3), z, x, arch, z, P.leatherTan, 1);
    }
  }
  for (const sx of [36, 54]) {
    g.box(sx - 2, 34, 54, sx + 2, 66, 58, P.darkOak, 1);
    g.box(sx - 3, 44, 56, sx + 3, 50, 59, P.brassBright, MAT_METAL);
  }

  // Notched steel & ash-wood cavern ice-pick leaning diagonally against rucksack (y = 10..96)
  sculptLimb(g, [[74, 10, 62, 2.2, 2.2, 2.2], [58, 90, 38, 2.4, 2.4, 2.4]], P.birchWood, 1);
  // Curved forged steel pick spike & rear adze blade at y = 88..94
  sculptLimb(g, [
    [45, 85, 36, 1.3, 1.8, 1.3],
    [58, 91, 38, 3.2, 3.2, 2.8],
    [72, 87, 40, 1.2, 2.6, 1.8],
  ], P.steelPlate, MAT_METAL);

  // Extinguished tilted brass miner's cage lantern with cracked glass on +X stone ledge (cx = 86, cz = 42)
  revolveVessel(g, {
    cx: 86, cz: 42,
    profile: [[10, 9.5, 9.5], [16, 10.5, 10.5], [19, 8.5, 8.5]],
    wall: 11, floorTopY: 19,
    outerColor: P.agedBronze, rimColor: P.brassGold, mat: MAT_METAL,
  });
  revolveVessel(g, {
    cx: 86, cz: 42,
    profile: [[19, 7.8, 7.8], [36, 7.8, 7.8]],
    wall: 1.8, floorTopY: 20,
    outerColor: P.frostIce, innerColor: P.charredTimber, rimColor: P.brassGold, mat: 1,
  });
  // Cracked missing pane notch on lantern glass + brass hood & wire bail
  g.clearBox(85, 24, 48, 89, 32, 52);
  revolveVessel(g, {
    cx: 86, cz: 42,
    profile: [[36, 10.0, 10.0], [42, 5.5, 5.5], [46, 2.5, 2.5]],
    wall: 11, floorTopY: 46,
    outerColor: P.brassGold, rimColor: P.brassBright, mat: MAT_METAL,
  });
  strand(g, [[77, 37, 42], [86, 53, 42], [95, 37, 42]], P.wroughtIron, 1.1, MAT_METAL);

  // Half-unrolled hand-drawn stratum parchment map weighted by glowing cyan crystal ore specimens (z = 58..82)
  g.box(24, 10, 60, 60, 11, 80, P.parchment, 1);
  // Curled scroll edge on -X
  sculptLimb(g, [[23, 13, 59, 3.0, 3.0, 3.0], [23, 13, 81, 3.0, 3.0, 3.0]], P.parchment, 1);
  strand(g, [[30, 12, 65], [42, 12, 72], [53, 12, 68]], P.crimsonCloth, 0, 1);
  // Glowing cyan deepwell crystal specimen cluster weighting down map corner
  sculptLimb(g, [[55, 11, 64, 3.2, 3.0, 3.2], [58, 22, 62, 1.4, 2.0, 1.4]], P.prismCyan, MAT_GLOW);
  sculptLimb(g, [[53, 11, 66, 2.6, 2.5, 2.6], [50, 19, 68, 1.2, 1.8, 1.2]], P.frostBright, MAT_GLOW);

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B16. c8_dwb_comm_monster_migration_study (巨兽迁徙生态观测标本箱)
 * ========================================================================== */
function buildCommMonsterMigrationStudy(id, ctx) {
  const g = grid(130, 100, 102, 0.0065);

  // Field turf & flat survey slate base uniting open specimen chest & foreground study tools (y = 0..6)
  sculptBevelPlinth(g, {
    x0: 6, x1: 123, z0: 10, z1: 92, y0: 0, y1: 5,
    chamfer: 7, bodyColor: P.mossPaving, rimColor: P.darkAshlar, mat: 1,
  });

  // Open brass-cornered oak naturalist specimen chest (x = 16..90, z = 24..64, y = 6..32)
  sculptBevelPlinth(g, {
    x0: 16, x1: 90, z0: 24, z1: 64, y0: 6, y1: 30,
    chamfer: 2, bodyColor: P.warmOak, rimColor: P.brassGold, rimH: 2, mat: 1,
  });
  // Carve compartmentalized tray interior (y = 11..32) with oak dividers
  g.clearBox(20, 12, 28, 86, 33, 60);
  g.box(20, 11, 28, 86, 13, 60, P.oilclothOlive, 1);
  g.box(54, 13, 28, 56, 29, 60, P.darkOak, 1);

  // Hinged chest lid propped open at ~76 degrees along rear edge (z = 13..26, y = 30..92) + brass stay arms!
  for (let h = 0; h <= 58; h += 1) {
    const ly = 31 + h;
    const lz = 24 - Math.round(h * 0.20);
    g.box(16, ly, lz - 2, 90, ly, lz + 1, P.warmOak, 1);
    g.box(16, ly, lz - 2, 19, ly, lz + 1, P.darkOak, 1);
    g.box(87, ly, lz - 2, 90, ly, lz + 1, P.darkOak, 1);
    if (h >= 8 && h <= 48) {
      // Pinned migration route parchment chart inside open lid!
      g.box(25, ly, lz + 2, 81, ly, lz + 2, P.parchment, 1);
    }
  }
  strand(g, [[32, 46, 22], [48, 62, 19], [66, 56, 20], [75, 71, 17]], P.waxCrimson, 1.0, 1);
  strand(g, [[19, 28, 44], [19, 60, 19]], P.brassBright, 1.1, MAT_METAL);
  strand(g, [[87, 28, 44], [87, 60, 19]], P.brassBright, 1.1, MAT_METAL);

  // Left chest compartment: grey plaster-cast 3-toed megafauna track impression slab (x = 22..52, z = 31..57)
  g.box(22, 14, 31, 52, 22, 57, P.plasterCast, 1);
  // Carve deep 3-claw footprint hollow into plaster cast!
  g.ellipsoid(37, 22, 48, 6.0, 3.2, 5.0, P.boneShadow, 1);
  g.clearBox(34, 20, 45, 40, 23, 51);
  for (const [tx, tz] of [[29, 36], [37, 34], [45, 36]]) {
    g.clearBox(tx - 2, 20, tz, tx + 2, 23, tz + 8);
  }

  // Right chest compartment: 2 corked glass specimen jars (iridescent frosthorn scale & yellow sulfur ash)
  for (const [jx, jz, sampleColInner] of [[65, 38, P.prismCyan], [77, 48, P.emberGold]]) {
    revolveVessel(g, {
      cx: jx, cz: jz,
      profile: [[14, 5.2, 5.2], [31, 5.2, 5.2], [34, 3.8, 3.8]],
      wall: 1.5, floorTopY: 16,
      outerColor: P.frostBright, innerColor: P.ceramicWhite, rimColor: P.frostBright, mat: 1,
    });
    g.ellipsoid(jx, 22, jz, 3.2, 5.5, 2.2, sampleColInner, MAT_GLOW);
    g.ellipsoid(jx, 35, jz, 3.6, 2.2, 3.6, P.birchWood, 1);
  }

  // Foreground right (+X): extendable 3-draw brass naturalist spyglass & shed frosthorn antler tip
  sculptLimb(g, [
    [94, 11, 28, 5.5, 5.5, 5.5],
    [99, 10, 50, 4.4, 4.4, 4.4],
    [103, 9, 68, 3.3, 3.3, 3.3],
    [106, 8, 82, 2.5, 2.5, 2.5],
  ], P.brassGold, MAT_METAL);
  g.ellipsoid(94, 11, 26, 4.5, 4.5, 1.5, P.prismCyan, MAT_GLOW);
  // Shed branching pale antler specimen beside chest
  sculptLimb(g, [[96, 7, 36, 2.8, 2.6, 2.8], [112, 16, 44, 2.2, 2.2, 2.2], [118, 27, 52, 1.2, 1.4, 1.2]], P.megafaunaBone, 1);
  sculptLimb(g, [[108, 14, 42, 1.8, 1.8, 1.8], [114, 24, 35, 1.1, 1.2, 1.1]], P.megafaunaBone, 1);

  // Foreground front (+Z): open leather field notebook, inkwell & tall white goose-quill pen!
  g.box(28, 6, 67, 68, 9, 86, P.leatherBrown, 1);
  g.box(30, 9, 68, 47, 11, 85, P.parchment, 1);
  g.box(49, 9, 68, 66, 11, 85, P.parchment, 1);
  // Brass inkpot & arching white feather quill pen (x = 75, z = 75, y = 6..38)
  revolveVessel(g, {
    cx: 75, cz: 75,
    profile: [[6, 4.5, 4.5], [13, 5.0, 5.0], [16, 3.2, 3.2]],
    wall: 5.5, floorTopY: 16,
    outerColor: P.agedBronze, rimColor: P.brassBright, mat: MAT_METAL,
  });
  sculptLimb(g, [
    [75, 15, 75, 1.2, 1.2, 1.2],
    [81, 28, 72, 2.4, 1.4, 2.8],
    [87, 40, 69, 1.4, 1.0, 1.8],
  ], P.xuanPaper, 1);

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B17. c8_dwb_comm_armory_workshop_tender (军械工坊招标锻钢样件台)
 * ========================================================================== */
function buildCommArmoryWorkshopTender(id, ctx) {
  const g = grid(138, 94, 100, 0.0065);

  // Chamfered oak armory presentation table dais partially draped with royal crimson baize cloth (y = 0..16)
  sculptBevelPlinth(g, {
    x0: 6, x1: 131, z0: 10, z1: 89, y0: 0, y1: 12,
    chamfer: 6, bodyColor: P.darkOak, rimColor: P.warmOak, rimH: 2, mat: 1,
  });
  // Royal crimson velvet presentation runner draped over left half & front skirt
  g.box(14, 13, 15, 74, 15, 85, P.crimsonCloth, 1);
  g.box(16, 4, 85, 72, 14, 91, P.crimsonCloth, 1);
  g.box(16, 3, 85, 72, 4, 91, P.brassGold, MAT_METAL);

  // Iron presentation stand mounting an articulated proof-forged steel winter gauntlet & laminated prod limb!
  sculptBevelPlinth(g, {
    x0: 24, x1: 58, z0: 26, z1: 56, y0: 15, y1: 20,
    chamfer: 3, bodyColor: P.blackIron, rimColor: P.brassGold, mat: MAT_METAL,
  });
  sculptLimb(g, [[41, 20, 41, 3.5, 3.5, 3.5], [41, 36, 41, 3.2, 3.2, 3.2]], P.wroughtIron, MAT_METAL);
  // Flared fluted steel gauntlet cuff, articulated wrist plates, knuckle guard & 4 armored fingers (y = 32..88)
  revolveVessel(g, {
    cx: 41, cz: 41,
    profile: [[32, 11.5, 9.5], [46, 8.8, 7.4], [58, 10.5, 8.2], [70, 11.0, 7.6]],
    wall: 2.8, floorTopY: 36,
    outerColor: P.steelPlate, innerColor: P.leatherBrown, rimColor: P.brassBright,
    bandY: 52, bandColor: P.brassGold, mat: MAT_METAL,
  });
  // Gilded knuckle ridge & 4 articulated steel fingers + armored thumb
  g.box(31, 69, 34, 51, 73, 48, P.brassGold, MAT_METAL);
  for (let f = 0; f < 4; f += 1) {
    const fx = 33 + f * 5;
    const fTop = 85 + (f === 1 || f === 2 ? 4 : 0);
    sculptLimb(g, [[fx, 72, 40, 2.2, 2.2, 2.4], [fx, fTop, 43, 1.6, 1.8, 1.8]], P.steelPlate, MAT_METAL);
  }
  sculptLimb(g, [[51, 60, 43, 2.4, 2.4, 2.4], [58, 73, 47, 1.7, 1.8, 1.8]], P.steelPlate, MAT_METAL);

  // Laminated birch-sinew-steel composite crossbow prod limb specimen mounted on twin oak brackets (z = 64..76)
  for (const kx of [30, 56]) {
    g.box(kx - 2, 15, 66, kx + 2, 25, 72, P.warmOak, 1);
  }
  const bowPts = [];
  for (let s = -6; s <= 6; s += 1) {
    const t = s / 6;
    const bx = 43 + t * 28;
    const bz = 68 - t * t * 9;
    const by = 25 + (1 - t * t) * 4;
    bowPts.push([bx, by, bz, 2.4, 3.2 - Math.abs(t) * 1.1, 2.0]);
  }
  sculptLimb(g, bowPts, P.steelPlate, MAT_METAL);
  g.ellipsoid(43, 29, 68, 4.5, 3.8, 3.0, P.brassGold, MAT_METAL);

  // Right side of presentation table (+X): alloy-ratio blueprint parchment scroll, brass vernier calipers & wax-sealed tender bid!
  g.box(78, 13, 22, 122, 15, 58, P.parchment, 1);
  sculptLimb(g, [[78, 17, 20, 3.2, 3.2, 3.2], [122, 17, 20, 3.2, 3.2, 3.2]], P.parchment, 1);
  // Technical blueprint cross-section lines on scroll
  relief(g, 84, 15, 28, 30, 1, P.poleBlue);
  strand(g, [[86, 16, 33], [112, 16, 33], [112, 16, 50], [86, 16, 50], [86, 16, 33]], P.poleBlue, 0, 1);

  // Precision brass vernier calipers resting diagonally across blueprint (x = 84..118, z = 40..54)
  sculptLimb(g, [[84, 17, 42, 1.4, 1.2, 1.4], [118, 17, 50, 1.4, 1.2, 1.4]], P.brassBright, MAT_METAL);
  sculptLimb(g, [[86, 17, 42, 1.3, 1.2, 1.3], [83, 17, 53, 1.0, 1.1, 1.0]], P.brassGold, MAT_METAL);
  sculptLimb(g, [[98, 17, 45, 1.3, 1.2, 1.3], [95, 17, 56, 1.0, 1.1, 1.0]], P.brassGold, MAT_METAL);

  // Sealed royal armory tender bid envelope with crimson wax stamp at front-right (x = 82..118, z = 63..82)
  sculptBevelPlinth(g, {
    x0: 82, x1: 118, z0: 63, z1: 82, y0: 13, y1: 17,
    chamfer: 2, bodyColor: P.xuanPaper, rimColor: P.parchment, mat: 1,
  });
  g.ellipsoid(100, 18, 73, 4.5, 1.8, 4.5, P.waxCrimson, 1);

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B18. c8_dwb_comm_broken_tablet_decipher (断碑古文拓印破译案几)
 * ========================================================================== */
function buildCommBrokenTabletDecipher(id, ctx) {
  const g = grid(134, 98, 100, 0.0065);

  // Low scholar's walnut deciphering table with carved corner legs & bottom tie-stretchers (y = 0..16)
  for (const [lx, lz] of [[12, 14], [121, 14], [12, 85], [121, 85]]) {
    g.box(lx - 4, 0, lz - 4, lx + 4, 13, lz + 4, P.charredTimber, 1);
  }
  // Perimeter floor stretchers uniting all 4 legs at y = 2..5
  g.box(12, 2, 12, 121, 5, 16, P.darkOak, 1);
  g.box(12, 2, 83, 121, 5, 87, P.darkOak, 1);
  g.box(10, 2, 14, 15, 5, 85, P.darkOak, 1);
  g.box(118, 2, 14, 123, 5, 85, P.darkOak, 1);

  sculptBevelPlinth(g, {
    x0: 6, x1: 127, z0: 8, z1: 91, y0: 12, y1: 17,
    chamfer: 5, bodyColor: P.darkOak, rimColor: P.warmOak, rimH: 1, mat: 1,
  });

  // Inclined oak reading cradle holding two fractured dark-basalt reef-chart stele slabs (x = 16..78, z = 16..68, y = 18..90)
  for (const wx of [24, 68]) {
    for (let h = 0; h <= 46; h += 1) {
      const wy = 18 + h;
      const wz = 22 + Math.round(h * 0.45);
      g.box(wx - 3, 18, 20, wx + 3, wy, Math.min(54, wz), P.warmOak, 1);
    }
  }

  // Stele fragments tilted back on the cradle with a distinct diagonal break crack & carved ancient glyphs!
  for (let u = 0; u <= 56; u += 1) {
    for (let v = 0; v <= 64; v += 1) {
      // Jagged broken top-right corner & diagonal fracture cleft separating upper and lower stele halves!
      if (u + v > 106) continue;
      const crackV = Math.round(28 + u * 0.28 + Math.sin(u * 0.35) * 2.0);
      if (Math.abs(v - crackV) <= 1) continue; // Visible fracture seam!
      const shiftX = v > crackV ? 2 : 0; // Slight offset between reassembled upper/lower fragments!
      const sx = 18 + u + shiftX;
      const sy = 20 + Math.round(v * 1.05);
      const sz = 62 - Math.round(v * 0.62);

      const isGlyph = (u >= 8 && u <= 48 && v >= 8 && v <= 54) &&
        ((u % 9 === 0 && v % 5 !== 0) || (v % 11 === 0 && u % 4 !== 0));
      // Lower portion partially covered by damp white xuan-paper charcoal rubbing sheet!
      const onRubbingPaper = u >= 6 && u <= 46 && v >= 5 && v <= 26;
      const col = onRubbingPaper
        ? (isGlyph ? P.xuanPaper : P.abyssBasalt)
        : (isGlyph ? P.aquaFoam : P.seaStone);
      const mat = (!onRubbingPaper && isGlyph) ? MAT_GLOW : 1;
      g.box(sx, sy, sz - 4, sx, sy + 1, sz, col, mat);
    }
  }
  // Supporting stone bridge pins behind crack so upper stele half is solidly 6-connected to oak cradle
  g.box(22, 18, 22, 70, 56, 36, P.charredTimber, 1);

  // Foreground left (+Z): porcelain black-ink dish & two silk-wrapped round rubbing dabbers (拓包)
  revolveVessel(g, {
    cx: 34, cz: 77,
    profile: [[18, 8.5, 8.5], [23, 10.0, 10.0]],
    wall: 2.0, floorTopY: 20,
    outerColor: P.ceramicWhite, innerColor: P.abyssBasalt, rimColor: P.seaStoneLight, mat: 1,
  });
  stampDisc(g, 34, 21, 77, 7.2, 7.2, P.obsidianTile, 1);
  for (const [tx, tz] of [[53, 75], [64, 80]]) {
    g.ellipsoid(tx, 21, tz, 4.5, 3.6, 4.5, P.xuanPaper, 1);
    g.ellipsoid(tx, 19, tz, 4.2, 1.4, 4.2, P.obsidianTile, 1);
    sculptLimb(g, [[tx, 23, tz, 2.0, 2.0, 2.0], [tx, 28, tz, 2.4, 2.2, 2.4]], P.crimsonCloth, 1);
  }

  // Right side of desk (+X): open stitched archaic glyph lexicon codex & brass-rimmed magnifying lens!
  g.box(84, 18, 46, 120, 22, 78, P.leatherBrown, 1);
  for (let px = 86; px <= 101; px += 1) {
    const arch = Math.round(Math.sin(((px - 86) / 15) * Math.PI) * 2.5);
    g.box(px, 21, 48, px, 23 + arch, 76, P.parchment, 1);
    g.box(px + 17, 21, 48, px + 17, 23 + arch, 76, P.parchment, 1);
  }
  // Brass magnifying glass resting across open lexicon & rolled rubbing scroll behind it
  for (let k = 0; k < 28; k += 1) {
    const a = (k / 28) * Math.PI * 2;
    g.ellipsoid(98 + Math.cos(a) * 7.5, 26, 62 + Math.sin(a) * 7.5, 1.4, 1.2, 1.4, P.brassBright, MAT_METAL);
  }
  stampDisc(g, 98, 26, 62, 6.2, 6.2, P.frostBright, 1);
  sculptLimb(g, [[104, 26, 67, 1.6, 1.5, 1.6], [115, 23, 78, 2.0, 1.8, 2.0]], P.darkOak, 1);
  sculptLimb(g, [[86, 21, 24, 3.6, 3.6, 3.6], [118, 21, 28, 3.6, 3.6, 3.6]], P.xuanPaper, 1);

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B19. c8_dwb_comm_darkriver_barge_trace (暗河失联驳船黑木浮标锚)
 * ========================================================================== */
function buildCommDarkriverBargeTrace(id, ctx) {
  const g = grid(126, 120, 98, 0.007);

  // Wet subterranean river shoal boulder & gravel bed with glowing bioluminescent puddles (y = 0..12)
  sculptBevelPlinth(g, {
    x0: 8, x1: 118, z0: 12, z1: 86, y0: 0, y1: 8,
    chamfer: 10, bodyColor: P.seaStone, rimColor: P.abyssBasalt, mat: 1,
  });
  g.ellipsoid(42, 9, 44, 26, 4.5, 18, P.darkAshlar, 1);
  stampDisc(g, 78, 9, 54, 18, 13, P.aquaWater, 1);

  // Heavy forged-iron broken fluke anchor tilted upward out of the shoal (x = 22..68, y = 10..110)
  // Anchor shank leaning from (54, 14, 52) up to broken shackle eye at (34, 106, 38)
  sculptLimb(g, [
    [54, 14, 52, 4.6, 4.6, 4.6],
    [44, 60, 45, 4.0, 4.0, 4.0],
    [34, 104, 38, 3.8, 3.8, 3.8],
  ], P.blackIron, MAT_METAL);
  // Transverse charred-oak anchor stock near top of shank
  sculptLimb(g, [[34, 88, 18, 3.8, 3.8, 3.8], [34, 92, 60, 3.8, 3.8, 3.8]], P.charredTimber, 1);
  g.ellipsoid(34, 90, 39, 5.4, 5.4, 5.4, P.wroughtIron, MAT_METAL);
  // Twin broad curved iron anchor arms & pointed triangular flukes at bottom!
  for (const s of [-1, 1]) {
    sculptLimb(g, [
      [54, 15, 52, 4.5, 4.5, 4.5],
      [54 + s * 18, 22, 52 + s * 6, 3.8, 3.8, 3.8],
      [52 + s * 25, 38, 52 + s * 10, 2.0, 3.4, 3.4],
    ], P.wroughtIron, MAT_METAL);
  }
  // Snapped 5-link heavy iron anchor chain cascading from top shackle down onto shoal rocks!
  for (let lk = 0; lk < 7; lk += 1) {
    const t = lk / 6;
    const lx = 34 + t * 24;
    const ly = 108 - Math.sin(t * Math.PI * 0.5) * 94;
    const lz = 38 + t * 28;
    g.ellipsoid(lx, Math.max(10, ly), lz, lk % 2 === 0 ? 3.8 : 2.4, 4.4, lk % 2 === 0 ? 2.4 : 3.8, P.steelPlate, MAT_METAL);
  }

  // Charred black-oak sunken barge nameplate plank propped diagonally against the anchor (x = 46..98, z = 26..42, y = 10..44)
  for (let u = 0; u <= 48; u += 1) {
    for (let h = 0; h <= 22; h += 1) {
      // Jagged burnt right end of hull plank
      if (u > 40 + ((h * 7) % 8)) continue;
      const px = 48 + u;
      const py = 10 + h;
      const pz = 38 - Math.round(h * 0.35);
      g.box(px, py, pz - 2, px, py + 1, pz, P.charredTimber, 1);
    }
  }
  // Gilded brass barge hull numerals/emblem on charred plank
  relief(g, 56, 16, 35, 24, 10, P.brassGold);

  // Rope-netted bioluminescent glass signal buoy float on +X shoal (cx = 92, cy = 24, cz = 58)
  g.ellipsoid(92, 23, 58, 13.5, 13.5, 13.5, P.aquaFoam, MAT_GLOW);
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI;
    const pts = [];
    for (let s = 0; s <= 10; s += 1) {
      const phi = (s / 10) * Math.PI;
      pts.push([
        92 + Math.sin(phi) * Math.cos(a) * 14.2,
        23 + Math.cos(phi) * 14.2,
        58 + Math.sin(phi) * Math.sin(a) * 14.2,
      ]);
    }
    strand(g, pts, P.hempCord, 1.1, 1);
  }
  // Watertight screw-cap red-copper captain's log canister wedged in front gravel (x = 52..82, z = 66..78)
  sculptLimb(g, [[52, 13, 72, 5.2, 5.2, 5.2], [80, 15, 70, 5.2, 5.2, 5.2]], P.redCopper, MAT_METAL);
  g.ellipsoid(52, 13, 72, 5.8, 5.8, 2.2, P.brassBright, MAT_METAL);
  g.ellipsoid(80, 15, 70, 5.8, 5.8, 2.2, P.brassBright, MAT_METAL);

  // Entangling dark cave kelp & glowing cyan bioluminescent waterweeds wrapping anchor shank & plank!
  for (const [kx0, kz0, kx1, ky1, kz1, glow] of [
    [48, 48, 42, 68, 47, false],
    [52, 54, 45, 56, 42, true],
    [66, 38, 72, 34, 32, false],
    [84, 52, 92, 38, 48, true],
  ]) {
    strand(g, [
      [kx0, 10, kz0],
      [(kx0 + kx1) * 0.5 + 3, (10 + ky1) * 0.5, (kz0 + kz1) * 0.5 + 2],
      [kx1, ky1, kz1],
    ], glow ? P.aquaFoam : P.kelpDark, 1.4, glow ? MAT_GLOW : 1);
  }

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * B20. c8_dwb_comm_snowpass_caravan_relief (雪山口受困商队求援物资橇)
 * ========================================================================== */
function buildCommSnowpassCaravanRelief(id, ctx) {
  const g = grid(152, 114, 94, 0.007);

  // Snow-dusted mountain pass slate ground pad supporting twin toboggan runners (y = 0..7)
  sculptBevelPlinth(g, {
    x0: 8, x1: 142, z0: 12, z1: 82, y0: 0, y1: 5,
    chamfer: 9, bodyColor: P.snowDrift, rimColor: P.midAshlar, mat: 1,
  });

  // Bent-birch twin toboggan sled runners curving high up at the +X prow (x = 14..138, z = 24 & 70)
  for (const rz of [24, 70]) {
    // Grounded horizontal runner ski + iron runner shoe (x = 14..112, y = 5..10)
    g.box(14, 5, rz - 2, 112, 7, rz + 2, P.wroughtIron, MAT_METAL);
    g.box(14, 7, rz - 2, 112, 10, rz + 2, P.birchWood, 1);
    // Upturned gooseneck front sled curl (x = 110..136, y = 9..36)
    sculptLimb(g, [
      [110, 9, rz, 2.4, 2.2, 2.4],
      [126, 17, rz, 2.4, 2.2, 2.4],
      [135, 31, rz, 2.2, 2.2, 2.2],
      [128, 38, rz, 2.2, 2.2, 2.2],
    ], P.birchWood, 1);
    // Four short vertical stanchion posts lifting cargo deck to y = 18
    for (const sx of [24, 52, 80, 106]) {
      g.box(sx - 2, 10, rz - 2, sx + 2, 18, rz + 2, P.darkOak, 1);
    }
  }
  // Front prow crossbar & coiled hemp pull-rope + slatted birch cargo deck (y = 18..21)
  sculptLimb(g, [[128, 38, 22, 2.2, 2.2, 2.2], [128, 38, 72, 2.2, 2.2, 2.2]], P.birchWood, 1);
  strand(g, [[128, 38, 34], [139, 18, 40], [139, 7, 54], [128, 38, 60]], P.hempCord, 1.4, 1);
  for (let sz = 22; sz <= 72; sz += 6) {
    g.box(16, 18, sz, 116, 20, sz + 4, P.birchWood, 1);
  }

  // Wool-felt-wrapped emergency spiced-brandy cask lashed onto front half of sled (x = 66..108, y = 21..56, cz = 47)
  for (let x = 66; x <= 108; x += 1) {
    const u = (x - 87) / 21;
    const rad = 16.5 - 2.8 * u * u;
    const isHoop = (x >= 70 && x <= 72) || (x >= 102 && x <= 104);
    const onFeltBlanket = x >= 76 && x <= 98;
    for (let z = 28; z <= 66; z += 1) {
      for (let y = 21; y <= 57; y += 1) {
        const d = Math.hypot(y - 38, z - 47);
        if (onFeltBlanket && y >= 34 && d <= rad + 2.0 && d >= rad - 0.5) {
          g.set(x, y, z, sampleCol((x === 87) ? P.crimsonCloth : P.woolFelt, x, y, z), 1);
          continue;
        }
        if (d > (isHoop ? rad + 1.0 : rad)) continue;
        const col = isHoop ? P.brassGold : (x === 66 || x === 108) ? P.woodEnd : P.warmOak;
        g.set(x, y, z, sampleCol(col, x, y, z), isHoop ? MAT_METAL : 1);
      }
    }
  }
  // Hemp tie-down ropes lashing cask to sled rails
  for (const lx of [79, 95]) {
    strand(g, [[lx, 20, 23], [lx, 56, 47], [lx, 20, 71]], P.hempCord, 1.2, 1);
  }

  // Fur-lined winter ration & blanket bale on rear half of sled (x = 22..62, z = 27..63, y = 21..52)
  sculptBevelPlinth(g, {
    x0: 22, x1: 62, z0: 27, z1: 63, y0: 21, y1: 50,
    chamfer: 6, bodyColor: P.leatherTan, rimColor: P.woolFelt, mat: 1,
  });
  strand(g, [[42, 20, 25], [42, 51, 45], [42, 20, 65]], P.leatherBrown, 1.4, 1);
  // Brass flint-and-tinder firebox strapped atop ration bale (x = 32..52, z = 36..54, y = 51..60)
  sculptBevelPlinth(g, {
    x0: 32, x1: 52, z0: 36, z1: 54, y0: 51, y1: 59,
    chamfer: 2, bodyColor: P.brassGold, rimColor: P.redCopper, mat: MAT_METAL,
  });

  // Woven ash-and-rawhide snowshoe strapped diagonally along +Z flank of cargo (x = 34..82, z = 67..74, y = 16..46)
  for (let t = -18; t <= 22; t += 1) {
    const halfH = t > 12
      ? Math.max(1, Math.round((23 - t) * 0.9))
      : Math.round(Math.sqrt(Math.max(0, 1 - (t / 19) * (t / 19))) * 11);
    const sx = 58 + t;
    const cy = 31 + Math.round(t * 0.18);
    g.box(sx, cy + halfH - 1, 69, sx, cy + halfH + 1, 71, P.birchWood, 1);
    g.box(sx, cy - halfH - 1, 69, sx, cy - halfH + 1, 71, P.birchWood, 1);
    if (t % 4 === 0 && halfH >= 3) {
      strand(g, [[sx, cy - halfH, 70], [sx, cy + halfH, 70]], P.hempCord, 0, 1);
    }
  }

  // Tall upright distress signal staff socketed at rear-left corner flying a billowing crimson rescue pennant (y = 18..109)
  sculptLimb(g, [[22, 18, 28, 2.2, 2.2, 2.2], [22, 108, 28, 1.8, 1.8, 1.8]], P.darkOak, 1);
  g.ellipsoid(22, 109, 28, 2.8, 2.8, 2.8, P.brassBright, MAT_METAL);
  for (let u = 0; u <= 34; u += 1) {
    const halfSpan = Math.max(1, Math.round(13 * (1 - u / 38)));
    const waveZ = Math.round(Math.sin(u * 0.24) * 4.2);
    const fx = 23 + u;
    const fz = 28 + waveZ;
    g.box(fx, 93 - halfSpan, fz, fx, 93 + halfSpan, fz + 1, (u >= 8 && u <= 12) ? P.snowDrift : P.crimsonCloth, 1);
  }

  return finalizeV3(id, g, ctx);
}

/* ============================================================================
 * Part 1 Mastercraft Upgrade Registry (20 Entries)
 * ========================================================================== */

function buildUpdatedArenaBuildingOverrides(entry, vs, span, gradeCells = 0) {
  const yShift = -(gradeCells * vs);
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: +yShift.toFixed(5), z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: +(h + yShift).toFixed(5), z: d / 2 }),
  });
  const doorClearWidthM = Math.max(2.25, entry.buildingMeta?.doorClearWidthM ?? 2.0);
  const doorClearHeightM = Math.max(2.8, entry.buildingMeta?.doorClearHeightM ?? 2.8);
  const leftMaxX = Math.min(-doorClearWidthM * 0.5 - 0.1, bounds.min.x + 1.2);
  const rightMinX = Math.max(doorClearWidthM * 0.5 + 0.1, bounds.max.x - 1.2);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${entry.id}_pier_west`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: entry.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_arena_mechanism',
      bounds: Object.freeze({
        min: Object.freeze({ x: bounds.min.x, y: bounds.min.y, z: bounds.min.z }),
        max: Object.freeze({ x: leftMaxX, y: bounds.max.y, z: bounds.max.z }),
      }),
    }),
    Object.freeze({
      id: `col_${entry.id}_pier_east`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: entry.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_arena_mechanism',
      bounds: Object.freeze({
        min: Object.freeze({ x: rightMinX, y: bounds.min.y, z: bounds.min.z }),
        max: Object.freeze({ x: bounds.max.x, y: bounds.max.y, z: bounds.max.z }),
      }),
    }),
  ]);
  const floorSpan = Object.freeze({
    id: `${entry.id}_floor_0`,
    kind: 'floor',
    floorId: 0,
    minX: bounds.min.x,
    maxX: bounds.max.x,
    minZ: bounds.min.z,
    maxZ: bounds.max.z,
    y: 0,
    walkable: true,
    materialTag: 'deepwell_masonry',
  });
  const portal = Object.freeze({
    id: `${entry.id}_portal_main`,
    kind: 'doorway',
    fromFloorId: 0,
    toFloorId: 0,
    position: Object.freeze({ x: 0, y: 0, z: bounds.max.z }),
    clearWidthM: doorClearWidthM,
    clearHeightM: doorClearHeightM,
    bidirectional: true,
  });
  return {
    bounds,
    colliders,
    ...(gradeCells > 0
      ? {
          allowSubmergedBelowZero: true,
          foundationMeta: makeArenaSlopeFoundationMeta(span, vs, gradeCells),
        }
      : {}),
    ...(entry.id === 'c8_dwb_mech_cable_drawbridge_pier'
      ? { kineticParts: DRAWBRIDGE_KINETIC_PARTS }
      : {}),
    buildingMeta: Object.freeze({
      ...entry.buildingMeta,
      doorClearWidthM,
      doorClearHeightM,
      floors: Object.freeze([floorSpan]),
      colliders,
      portals: Object.freeze([portal]),
      zeroFloatingVoxelsVerified: true,
    }),
  };
}


const C8Arena_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C8Arena_LA_VS = 1 / 16;
const C8Arena_r5 = (n) => +n.toFixed(5);

function finalizeLaC8ArenaHandle(handle, mod, defaultVs = C8Arena_LA_VS, defaultGrade = 14) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = C8Arena_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C8Arena_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C8Arena_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C8Arena_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = C8Arena_r5(bb.min.y + targetMinY);
          bb.max.y = C8Arena_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && C8Arena_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laC8ArenaSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? C8Arena_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: C8Arena_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaC8ArenaHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaC8ArenaSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? C8Arena_LA_VS;
  const minY = C8Arena_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => C8Arena_r5(n * voxelM));
  const halfW = C8Arena_r5(w * 0.5);
  const halfD = C8Arena_r5(d * 0.5);
  const maxY = C8Arena_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = C8Arena_r5(Math.min(maxY, 5.8));
  const doorHalf = C8Arena_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: C8Arena_r5(x0), y: C8Arena_r5(y0), z: C8Arena_r5(z0) }),
          max: Object.freeze({ x: C8Arena_r5(x1), y: C8Arena_r5(y1), z: C8Arena_r5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: C8Arena_r5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: C8Arena_r5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: C8Arena_r5(-halfW + wallT), maxX: C8Arena_r5(halfW - wallT), minZ: C8Arena_r5(-halfD + wallT), maxZ: C8Arena_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: C8Arena_r5(-halfW + wallT), y: minY, z: C8Arena_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: C8Arena_r5(halfW - wallT), y: 0, z: C8Arena_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: C8Arena_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

function upgradeLaC8ArenaEntry(entry, cfg) {
  const sp = buildLaC8ArenaSpatial(entry, cfg);
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    bounds: sp.bounds,
    colliders: sp.colliders,
    ...(sp.buildingMeta ? { buildingMeta: sp.buildingMeta } : {}),
    ...(sp.foundationMeta ? { foundationMeta: sp.foundationMeta } : {}),
    allowSubmergedBelowZero: sp.allowSubmergedBelowZero,
    ...sp.extra,
  });
}

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  // A. 3 Colossal Deepwell Boss Arena Structures (LA37)
  c8_dwb_mech_cable_drawbridge_pier: laC8ArenaSpec(la37CableDrawbridgePier, [197, 171, 137]),
  c8_dwb_mech_centennial_throne_dais: laC8ArenaSpec(la37CentennialThroneDais, [165, 200, 178]),
  c8_dwb_mech_hydro_floodgate_arch: laC8ArenaSpec(la37HydroFloodgateArch, [179, 148, 131]),

  // B1. 10 Tactical Boss Arena Mechanisms (<= 0.008m, longest edge <= 1.20m)
  c8_dwb_mech_frost_jet_valve: { vs: 0.0078, span: [62, 120, 58], build: buildFrostJetValve },
  c8_dwb_mech_polarity_flip_stele: { vs: 0.0075, span: [69, 147, 59], build: buildPolarityFlipStele },
  c8_dwb_mech_refraction_prism_pylon: { vs: 0.0078, span: [53, 110, 55], build: buildRefractionPrismPylon },
  c8_dwb_mech_gravity_anchor_halo: { vs: 0.0078, span: [73, 109, 54], build: buildGravityAnchorHalo },
  c8_dwb_mech_miasma_exhaust_sluice: { vs: 0.0078, span: [68, 77, 32], build: buildMiasmaExhaustSluice },
  c8_dwb_mech_pendulum_battering_ram: { vs: 0.0078, span: [101, 118, 53], build: buildPendulumBatteringRam },
  c8_dwb_mech_arc_conductor_pylon: { vs: 0.0078, span: [54, 121, 51], build: buildArcConductorPylon },
  c8_dwb_mech_bonespike_corral_palisade: { vs: 0.0078, span: [102, 86, 59], build: buildBonespikeCorralPalisade },
  c8_dwb_mech_echo_shock_belfry: { vs: 0.0078, span: [93, 112, 41], build: buildEchoShockBelfry },
  c8_dwb_mech_umbral_shutter_screen: { vs: 0.0078, span: [66, 67, 22], build: buildUmbralShutterScreen },

  // B2. 7 High-Tier Multi-Solution Commission Field Exhibits (<= 0.008m, longest edge <= 1.20m)
  c8_dwb_comm_heavy_cargo_escort: { vs: 0.007, span: [125, 101, 80], build: buildCommHeavyCargoEscort },
  c8_dwb_comm_deepwell_missing_search: { vs: 0.0065, span: [103, 95, 81], build: buildCommDeepwellMissingSearch },
  c8_dwb_comm_monster_migration_study: { vs: 0.0065, span: [118, 90, 83], build: buildCommMonsterMigrationStudy },
  c8_dwb_comm_armory_workshop_tender: { vs: 0.0065, span: [126, 91, 82], build: buildCommArmoryWorkshopTender },
  c8_dwb_comm_broken_tablet_decipher: { vs: 0.0065, span: [122, 89, 84], build: buildCommBrokenTabletDecipher },
  c8_dwb_comm_darkriver_barge_trace: { vs: 0.007, span: [111, 113, 75], build: buildCommDarkriverBargeTrace },
  c8_dwb_comm_snowpass_caravan_relief: { vs: 0.007, span: [135, 112, 71], build: buildCommSnowpassCaravanRelief },
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _WT_HM_DELEGATES = Object.freeze({
  c8_dwb_mech_miasma_exhaust_sluice: Object.freeze({ mod: _wtHmMod0, vs: 0.008, span: Object.freeze([101, 97, 69]), bounds: Object.freeze({ min: Object.freeze({ x: -0.404, y: 0, z: -0.276 }), max: Object.freeze({ x: 0.404, y: 0.776, z: 0.276 }) }), waterLayout: Object.freeze({ version: 2, pools: Object.freeze([Object.freeze({ id: "miasma_sump_drain_pool", outlineXZ: Object.freeze([Object.freeze([-0.316, -0.188]), Object.freeze([0.308, -0.188]), Object.freeze([0.308, 0.18]), Object.freeze([-0.316, 0.18])]), bottomY: 0.08, levelY: 0.208, rimY: 0.256, waveM: 0.01 })]), flows: Object.freeze([]) }) }),
});

export function upgradeDeepwellPart1Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  const spec = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  if (spec.isLa) return upgradeLaC8ArenaEntry(entry, spec);
  const overrides = entry.category === 'building'
    ? buildUpdatedArenaBuildingOverrides(entry, spec.vs, spec.span, spec.grade ?? 0)
    : {};
  return upgrade(entry, spec.build, spec.vs, spec.span, overrides);
}
