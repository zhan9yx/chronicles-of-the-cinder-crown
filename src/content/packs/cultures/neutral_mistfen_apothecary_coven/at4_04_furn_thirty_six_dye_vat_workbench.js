/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/at4_04_furn_thirty_six_dye_vat_workbench.js
 * Stage 2 Atomic Asset Session 4 AT4-04 #10: `c3_mf_furn_thirty_six_dye_vat_workbench` (青砖蓼蓝染缸与绞布工作台).
 * Mistfen dye-house blue-brick twin indigo dye vat and hand-crank cloth wringer workbench
 * (`VS = 0.02`, grounded cleanly at `minY = 0`) featuring a stepped blue-brick masonry surround
 * housing two hollow deep-indigo-stained circular stoneware dye vats (`waterBasin` cavity from
 * `0.24m` to `0.78m` with bronze drain spigot and zero static liquid voxels), a right-side thick
 * cypress draining workbench (`wringer_cloth_surface`) with a twin-roller hand-crank wooden cloth
 * wringer, an overhead timber drying frame draped with four gradient indigo-dyed linen cloth bolts
 * (`clothParts: 4`, `pin: 'top'`), a leaning dye-stirring pole, and an earthenware indigo paste jar.
 * Zero static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c3_mf_furn_thirty_six_dye_vat_workbench';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 92;
const H = 98;
const D = 52;

export const spec = Object.freeze({
  id: entryId,
  name: '青砖蓼蓝染缸与绞布工作台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.24,
    rimY: 0.78,
    outlets: Object.freeze(['indigo_vat_drain']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c3_mf_furn_thirty_six_dye_vat_workbench_sock_interact',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'indigo_dye_vat_station',
    kind: 'station',
    domain: 'dyeing',
    socket: 'c3_mf_furn_thirty_six_dye_vat_workbench_sock_interact',
    at: [0, 0.86, 0],
  },
  {
    id: 'wringer_cloth_surface',
    kind: 'surface',
    socket: 'c3_mf_furn_thirty_six_dye_vat_workbench_sock_interact',
    at: [0.46, 0.84, 0],
    clearanceM: [0.48, 0.28, 0.42],
    accepts: ['linen_bolt', 'indigo_paste_jar', 'dyed_silk', 'apothecary_jar', 'jar', 'wooden_bucket'],
  },
);

function blueBrickShader(baseHex, mortarHex) {
  const hi = shadeColorHex(baseHex, 1.08);
  const lo = shadeColorHex(baseHex, 0.92);
  return (x, y, z) => {
    const course = (y >> 1);
    const stagger = (course & 1) ? 2 : 0;
    const brick = (((x + stagger) >> 2) + course + (z >> 2)) & 3;
    if ((y & 1) === 0 && (((x + stagger) & 3) === 0)) return mortarHex;
    if (brick === 0) return hi;
    if (brick === 2) return lo;
    return baseHex;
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
  const g = grid(W, H, D, VS);

  // Mistfen Indigo Dye House Palette (strictly 2 voxel materials: default brick/stoneware/timber + forged_metal iron/bronze)
  const BRICK_BLUE = 0x56606b;
  const BRICK_MORTAR = 0x3b424a;
  const BRICK_CAP = 0x6b7682;
  const VAT_INDIGO_STAIN = 0x1d2b44;
  const VAT_CLAY_RIM = 0x3a322d;
  const WOOD_DARK = 0x4a3320;
  const WOOD_MID = 0x705032;
  const WOOD_LIGHT = 0x8f6b45;
  const JAR_CLAY = 0x5c3c2c;
  const IRON_DARK = 0x282d33;
  const BRONZE_SPIGOT = 0xb5893e;

  const brick = blueBrickShader(BRICK_BLUE, BRICK_MORTAR);

  // Coordinate anchors: occupied X = 6..85 (cx = 46), Z = 10..42 (cz = 26), Y = 0..92
  const VAT_CZ = 26;
  const VAT1_CX = 20;
  const VAT2_CX = 42;
  const VAT_R_IN = 7.6;
  const VAT_R_RIM = 9.4;

  // =========================================================================
  // 1. BLUE-BRICK TWIN CIRCULAR INDIGO DYE VATS (HOLLOW CAVITY, ZERO LIQUID)
  // =========================================================================
  // Grounded blue-brick masonry plinth & twin vat surround (x = 8..54, z = 13..39, gy = 0..38 -> rimY = 0.78m)
  for (let y = 0; y <= 38; y += 1) {
    for (let z = 13; z <= 39; z += 1) {
      for (let x = 8; x <= 54; x += 1) {
        const d1 = Math.hypot(x - VAT1_CX, z - VAT_CZ);
        const d2 = Math.hypot(x - VAT2_CX, z - VAT_CZ);
        const dMin = Math.min(d1, d2);
        // Hollow vat basins from y = 12 (floorY = 0.24m) to y = 38 (rimY = 0.78m) -> strictly empty air!
        if (y >= 12 && dMin <= VAT_R_IN) continue;
        // Vat inner stoneware wall stained deep indigo (y = 11..38)
        const isVatFloor = y === 11 && dMin <= VAT_R_IN;
        const isVatInnerWall = y >= 12 && dMin > VAT_R_IN && dMin <= VAT_R_RIM;
        const isTopCap = y === 38 && dMin > VAT_R_RIM;
        if (isVatFloor || isVatInnerWall) {
          g.set(x, y, z, y === 38 ? VAT_CLAY_RIM : VAT_INDIGO_STAIN, y === 38 ? 'stone' : 'glaze');
        } else if (isTopCap) {
          g.set(x, y, z, BRICK_CAP, 'stone');
        } else {
          g.set(x, y, z, brick(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Raised stoneware lip ring around both circular dye vats at y = 39 (subtle 1-voxel lip)
  for (const vcx of [VAT1_CX, VAT2_CX]) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > VAT_R_IN && d <= VAT_R_RIM) {
          g.set(vcx + dx, 39, VAT_CZ + dz, VAT_CLAY_RIM, 'stone');
        }
      }
    }
  }
  // Bronze indigo_vat_drain spigot & valve handle at front base (x = 31, y = 11..14, z = 40..42)
  for (let z = 40; z <= 42; z += 1) {
    g.set(31, 12, z, BRONZE_SPIGOT, 'forged_metal');
    g.set(31, 13, z, BRONZE_SPIGOT, 'forged_metal');
  }
  g.set(31, 11, 42, BRONZE_SPIGOT, 'forged_metal');
  g.set(30, 14, 41, BRONZE_SPIGOT, 'forged_metal');
  g.set(31, 14, 41, BRONZE_SPIGOT, 'forged_metal');
  g.set(32, 14, 41, BRONZE_SPIGOT, 'forged_metal');

  // =========================================================================
  // 2. RIGHT-SIDE CYPRESS DRAINING WORKBENCH & TWIN-ROLLER HAND-CRANK WRINGER
  // =========================================================================
  // Four grounded timber bench legs with forged-iron foot shoes (x = 57..82, z = 14..38, gy = 0..39)
  for (const lx of [57, 81]) {
    for (const lz of [14, 36]) {
      for (let y = 0; y <= 39; y += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          for (let dz = 0; dz <= 1; dz += 1) {
            const isShoe = y <= 2;
            g.set(lx + dx, y, lz + dz, isShoe ? IRON_DARK : WOOD_DARK, isShoe ? 'forged_metal' : 'timber');
          }
        }
      }
    }
  }
  // Lower storage stretcher shelf (y = 12..13) & thick slatted draining tabletop (y = 40..41 -> 0.84m)
  for (let z = 13; z <= 39; z += 1) {
    for (let x = 55; x <= 84; x += 1) {
      if (x >= 57 && x <= 82 && z >= 15 && z <= 37) {
        g.set(x, 12, z, WOOD_DARK, 'timber');
        g.set(x, 13, z, WOOD_MID, 'timber');
      }
      const isTrim = x === 55 || x === 84 || z === 13 || z === 39;
      g.set(x, 40, z, WOOD_DARK, 'timber');
      g.set(x, 41, z, isTrim ? WOOD_DARK : ((z & 2) === 0 ? WOOD_LIGHT : WOOD_MID), 'timber');
    }
  }

  // Twin-roller hand-crank wooden cloth wringer mounted at left edge of bench (x = 56..60, z = 17..35, y = 42..56)
  for (const sz of [17, 35]) {
    for (let y = 42; y <= 56; y += 1) {
      for (let x = 56; x <= 59; x += 1) {
        const isBracket = y === 42 || y === 55;
        g.set(x, y, sz, isBracket ? IRON_DARK : WOOD_DARK, isBracket ? 'forged_metal' : 'timber');
      }
    }
  }
  // Top tension crossbar & dual wooden squeeze rollers (z = 18..34)
  for (let z = 18; z <= 34; z += 1) {
    g.set(57, 55, z, WOOD_DARK, 'timber');
    g.set(58, 55, z, WOOD_MID, 'timber');
    // Lower roller (y = 45..47) & upper roller (y = 49..51)
    for (const ry of [46, 50]) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = 0; dx <= 2; dx += 1) {
          if (Math.abs(dy) === 1 && (dx === 0 || dx === 2)) continue;
          const isCap = z === 18 || z === 34;
          g.set(56 + dx, ry + dy, z, isCap ? IRON_DARK : WOOD_LIGHT, isCap ? 'forged_metal' : 'timber');
        }
      }
    }
  }
  // Top brass tension screw knobs on wringer frame
  for (const kz of [21, 31]) {
    g.set(57, 56, kz, BRONZE_SPIGOT, 'forged_metal');
    g.set(57, 57, kz, BRONZE_SPIGOT, 'forged_metal');
  }
  // Front forged-iron & oak hand-crank handle on lower wringer roller (z = 36..39, y = 46..52)
  g.set(57, 46, 36, IRON_DARK, 'forged_metal');
  g.set(57, 46, 37, IRON_DARK, 'forged_metal');
  for (let y = 46; y <= 52; y += 1) {
    g.set(57, y, 37, IRON_DARK, 'forged_metal');
  }
  g.set(57, 52, 38, WOOD_LIGHT, 'timber');
  g.set(57, 52, 39, WOOD_LIGHT, 'timber');

  // =========================================================================
  // 3. OVERHEAD TIMBER DRYING RACK, STIRRING POLE & INDIGO PASTE CROCK JAR
  // =========================================================================
  // Tall rear cypress drying-frame uprights (x = 9..11 and x = 81..83, z = 13..15, y = 39..92)
  for (const ux of [9, 81]) {
    for (let y = 39; y <= 92; y += 1) {
      for (let dx = 0; dx <= 2; dx += 1) {
        for (let dz = 0; dz <= 2; dz += 1) {
          const isBracket = y === 40 || y === 41 || y === 89;
          g.set(ux + dx, y, 13 + dz, isBracket ? IRON_DARK : WOOD_DARK, isBracket ? 'forged_metal' : 'timber');
        }
      }
    }
  }
  // Angled knee braces supporting top drying pole (y = 82..89)
  for (let i = 0; i <= 7; i += 1) {
    g.set(12 + i, 82 + i, 14, WOOD_MID, 'timber');
    g.set(80 - i, 82 + i, 14, WOOD_MID, 'timber');
  }
  // High horizontal cypress cloth-hanging crossbar (x = 6..85, y = 90..92, z = 14)
  for (let x = 6; x <= 85; x += 1) {
    g.set(x, 90, 14, WOOD_DARK, 'timber');
    g.set(x, 91, 14, WOOD_MID, 'timber');
    g.set(x, 92, 14, WOOD_LIGHT, 'timber');
  }

  // Leaning long indigo-stained wooden dye-stirring pole on left vat corner (gy = 0..56), face-connected to brick wall
  let prevPx = 6;
  let prevPz = 40;
  for (let i = 0; i <= 56; i += 1) {
    const px = 6 + Math.min(2, Math.floor(i / 20)); // steps 6 -> 7 -> 8 (flush with brick wall at x=8)
    const pz = 40 - Math.min(1, Math.floor(i / 40)); // steps 40 -> 39 (flush with front brick wall at z=39)
    const isStained = i <= 22;
    const matColor = isStained ? VAT_INDIGO_STAIN : WOOD_LIGHT;
    if (px !== prevPx) {
      g.set(prevPx, i, prevPz, matColor, 'timber');
    }
    if (pz !== prevPz) {
      g.set(px, i, prevPz, matColor, 'timber');
    }
    g.set(px, i, pz, matColor, 'timber');
    g.set(px, i, Math.max(39, pz - 1), isStained ? VAT_INDIGO_STAIN : WOOD_MID, 'timber'); // 2-deep shaft seated against wall
    if (i <= 12) {
      g.set(px + 1, i, pz, VAT_INDIGO_STAIN, 'timber'); // Flat stirring paddle blade at bottom
      g.set(px + 1, i, Math.max(39, pz - 1), VAT_INDIGO_STAIN, 'timber');
    }
    prevPx = px;
    prevPz = pz;
  }

  // Earthenware indigo-paste crock jar stored on lower bench shelf (x = 67..75, z = 22..30, y = 14..26)
  for (let y = 14; y <= 25; y += 1) {
    const rad = y <= 15 || y >= 24 ? 3.2 : 4.2;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const hex = y === 25 ? WOOD_MID : (y === 23 ? VAT_INDIGO_STAIN : JAR_CLAY);
        g.set(71 + dx, y, 26 + dz, hex, y === 25 ? 'timber' : 'glaze');
      }
    }
  }
  if (detail) {
    // Lid knob & decorative forged iron corner ties on brick vat surround
    g.set(71, 26, 26, WOOD_DARK, 'timber');
    for (const cx of [8, 54]) {
      for (const cz of [13, 39]) {
        for (const cy of [10, 24, 36]) {
          g.set(cx, cy, cz, IRON_DARK, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 4. GRADIENT INDIGO-DYED LONG HANGING CLOTH BOLTS (4 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Pale sky-indigo freshly dipped linen bolt
    Object.freeze({
      position: Object.freeze([toX(20.0), toY(72.0), toZ(15.2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(34 * VS).toFixed(4)]),
      tint: 0x9eb8d4,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.2,
    }),
    // Medium woad-blue second-dip linen bolt
    Object.freeze({
      position: Object.freeze([toX(36.0), toY(70.0), toZ(15.2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(38 * VS).toFixed(4)]),
      tint: 0x547aa8,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.0,
    }),
    // Deep indigo rich-dyed cloth bolt
    Object.freeze({
      position: Object.freeze([toX(52.0), toY(72.0), toZ(15.2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(34 * VS).toFixed(4)]),
      tint: 0x2b4a7a,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.9,
    }),
    // Midnight-indigo finished silk bolt draped above wringer bench
    Object.freeze({
      position: Object.freeze([toX(68.0), toY(74.0), toZ(15.2)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(30 * VS).toFixed(4)]),
      tint: 0x1b2e54,
      pin: 'top',
      amplitude: 0.03,
      phase: 2.7,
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
