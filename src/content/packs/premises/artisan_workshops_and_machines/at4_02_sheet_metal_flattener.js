/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/at4_02_sheet_metal_flattener.js
 * Stage 2 Atomic Asset Session 4 AT4-02 #9: `c11_mch_sheet_metal_flattener` (金属板碾平辊).
 * Heavy metalworking twin-roller sheet-metal flattener (`VS = 0.02`, grounded cleanly at
 * `minY = 0`) featuring a bolted cast-iron twin portal frame, parallel upper and lower polished
 * hardened-steel rollers with top twin brass screwdown adjustment handwheels, a brass thickness
 * vernier scale, right-side meshed reduction gears and large spoked crank flywheel, front and
 * rear sheet feed guide tables aligned to `metal_sheet_surface` with a rolled copper sheet in
 * the nip, and hanging workshop oil-wipe cloths (`clothParts >= 1`, `pin: 'top'`), with zero
 * static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_sheet_metal_flattener';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 88;
const H = 80;
const D = 72;

export const spec = Object.freeze({
  id: entryId,
  name: '金属板碾平辊',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_sheet_metal_flattener_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_sheet_metal_flattener_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: -0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.02 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'sheet_rolling_station',
    kind: 'station',
    domain: 'metalworking',
    socket: 'sock_c11_mch_sheet_metal_flattener_operator',
    at: [0, 0.9, 0],
  },
  {
    id: 'metal_sheet_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_sheet_metal_flattener_assistant',
    at: [0, 0.84, -0.34],
    clearanceM: [0.56, 0.24, 0.42],
    accepts: ['copper_sheet', 'iron_plate', 'tin_ingot'],
  }
);

function castFrame(baseHex) {
  const lo = shadeColorHex(baseHex, 0.9);
  return (x, y, z) => ((((x >> 2) + (y >> 2) + (z >> 2)) & 1) ? baseHex : lo);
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

  // Heavy Metalworking Mill Palette (2 voxel materials: default dark cast enamel / oak + forged_metal steel/iron/brass/copper)
  const ENAMEL_SLATE = 0x2a303a;
  const ENAMEL_DARK = 0x1e222b;
  const OAK_HANDLE = 0x6b4a2e;
  const IRON_CAST = 0x383e47;
  const STEEL_POLISHED = 0x9aa5b5;
  const STEEL_MID = 0x737e8e;
  const BRASS_BRIGHT = 0xc9a14a;
  const COPPER_SHEET = 0xc8743c;

  const body = castFrame(ENAMEL_SLATE);

  const MIDX = 41;
  const MIDZ = 36;
  const LEFT_X = 22;  // Left portal upright center
  const RIGHT_X = 60; // Right portal upright center
  const LOW_ROLL_Y = 40;
  const HIGH_ROLL_Y = 50;
  const NIP_Y = 45;   // 0.90m (sheet_rolling_station)
  const TABLE_Y = 42; // 0.84m (metal_sheet_surface)

  // =========================================================================
  // 1. HEAVY CAST-IRON TWIN PORTAL FRAME & BOLTED PEDESTAL BASE (gy = 0..60)
  // =========================================================================
  for (const ux of [LEFT_X, RIGHT_X]) {
    for (let y = 0; y <= 60; y += 1) {
      const flareZ = y < 4 ? 14 : y < 14 ? 11 : y < 34 ? 9 : 8;
      const hwX = y < 4 ? 4 : 3;
      for (let dz = -flareZ; dz <= flareZ; dz += 1) {
        const isFoot = y <= 2;
        const isLegWall = Math.abs(dz) >= flareZ - 3 || y <= 4 || y >= 32;
        const isBearingWindow = y >= LOW_ROLL_Y - 5 && y <= HIGH_ROLL_Y + 5 && Math.abs(dz) <= 4;
        if (!isLegWall) continue;
        for (let dx = -hwX; dx <= hwX; dx += 1) {
          if (isBearingWindow && Math.abs(dx) <= 1) continue;
          const isRim = isFoot || Math.abs(dx) === hwX;
          g.set(ux + dx, y, MIDZ + dz, isRim ? IRON_CAST : body(ux + dx, y, MIDZ + dz), isRim ? 'forged_metal' : undefined);
        }
      }
    }
    // Bronze bearing pillow blocks inside the upright housing window
    for (const ry of [LOW_ROLL_Y, HIGH_ROLL_Y]) {
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          g.set(ux, ry + dy, MIDZ + dz, BRASS_BRIGHT, 'forged_metal');
          g.set(ux - 1, ry + dy, MIDZ + dz, BRASS_BRIGHT, 'forged_metal');
          g.set(ux + 1, ry + dy, MIDZ + dz, BRASS_BRIGHT, 'forged_metal');
        }
      }
    }
  }

  // Lower cast-iron tie beams & sheet-stock storage shelf (gy = 8..12)
  for (let x = LEFT_X + 3; x <= RIGHT_X - 3; x += 1) {
    for (let y = 8; y <= 11; y += 1) {
      for (const tz of [MIDZ - 8, MIDZ + 8]) {
        g.set(x, y, tz, IRON_CAST, 'forged_metal');
        g.set(x, y, tz + (tz < MIDZ ? 1 : -1), IRON_CAST, 'forged_metal');
      }
    }
    for (let z = MIDZ - 7; z <= MIDZ + 7; z += 1) {
      g.set(x, 11, z, ENAMEL_DARK);
    }
  }
  // Upper portal tie crossbar (y = 57..60)
  for (let x = LEFT_X - 2; x <= RIGHT_X + 2; x += 1) {
    for (let y = 57; y <= 60; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        g.set(x, y, MIDZ + dz, y === 60 ? IRON_CAST : body(x, y, MIDZ + dz), y === 60 ? 'forged_metal' : undefined);
      }
    }
  }

  // =========================================================================
  // 2. TOP TWIN BRASS SCREWDOWN ADJUSTMENT HANDWHEELS & VERNIER GAUGE SCALE
  // =========================================================================
  for (const ux of [LEFT_X, RIGHT_X]) {
    // Vertical threaded brass pressure screw (y = 54..66)
    for (let y = 54; y <= 66; y += 1) {
      g.set(ux, y, MIDZ, (y & 1) ? BRASS_BRIGHT : IRON_CAST, 'forged_metal');
      g.set(ux + 1, y, MIDZ, (y & 1) ? BRASS_BRIGHT : IRON_CAST, 'forged_metal');
    }
    // Horizontal spoked brass screwdown handwheel at y = 66..67 (R = 5)
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= 27 && (d2 >= 16 || dx === 0 || dz === 0)) {
          g.set(ux + dx, 66, MIDZ + dz, BRASS_BRIGHT, 'forged_metal');
          g.set(ux + dx, 67, MIDZ + dz, BRASS_BRIGHT, 'forged_metal');
        }
      }
    }
  }
  // Brass thickness vernier caliper scale mounted on front of left upright
  for (let y = LOW_ROLL_Y; y <= HIGH_ROLL_Y + 4; y += 1) {
    g.set(LEFT_X, y, MIDZ + 9, (y % 2 === 0) ? BRASS_BRIGHT : STEEL_POLISHED, 'forged_metal');
    g.set(LEFT_X + 1, y, MIDZ + 9, BRASS_BRIGHT, 'forged_metal');
  }

  // =========================================================================
  // 3. PARALLEL UPPER & LOWER POLISHED HARDENED-STEEL ROLLERS + ROLLED COPPER SHEET
  // =========================================================================
  const ROLL_R = 4;
  for (const ry of [LOW_ROLL_Y, HIGH_ROLL_Y]) {
    for (let x = LEFT_X + 4; x <= RIGHT_X - 4; x += 1) {
      for (let dy = -ROLL_R; dy <= ROLL_R; dy += 1) {
        for (let dz = -ROLL_R; dz <= ROLL_R; dz += 1) {
          if (dy * dy + dz * dz <= ROLL_R * ROLL_R + 1) {
            const isSheen = dy === ROLL_R || dz === ROLL_R;
            g.set(x, ry + dy, MIDZ + dz, isSheen ? STEEL_POLISHED : STEEL_MID, 'forged_metal');
          }
        }
      }
    }
    // Roller steel axle shafts extending through bearings into right gearbox
    for (let x = LEFT_X - 3; x <= RIGHT_X + 10; x += 1) {
      g.set(x, ry, MIDZ, STEEL_POLISHED, 'forged_metal');
      g.set(x, ry + 1, MIDZ, STEEL_MID, 'forged_metal');
    }
  }

  // =========================================================================
  // 4. FRONT & REAR SHEET-METAL FEED GUIDE TABLES (y = 42 -> 0.84m) & COPPER SHEET IN NIP
  // =========================================================================
  for (const [z0, z1] of [[14, MIDZ - 5], [MIDZ + 5, 58]]) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = LEFT_X + 3; x <= RIGHT_X - 3; x += 1) {
        const isGuideRail = x <= LEFT_X + 4 || x >= RIGHT_X - 4;
        g.set(x, TABLE_Y, z, STEEL_MID, 'forged_metal');
        g.set(x, TABLE_Y - 1, z, IRON_CAST, 'forged_metal');
        if (isGuideRail) {
          g.set(x, TABLE_Y + 1, z, BRASS_BRIGHT, 'forged_metal');
        }
      }
    }
    // Angled cast-iron knee support brackets under feed tables
    for (const bx of [LEFT_X + 4, RIGHT_X - 4]) {
      const sgn = z0 < MIDZ ? -1 : 1;
      for (let s = 0; s < 10; s += 1) {
        g.set(bx, TABLE_Y - 2 - s, MIDZ + sgn * (15 - s), IRON_CAST, 'forged_metal');
        g.set(bx, TABLE_Y - 3 - s, MIDZ + sgn * (15 - s), IRON_CAST, 'forged_metal');
      }
    }
  }
  // Gleaming rolled copper sheet passing cleanly through the roller nip (y = NIP_Y)
  for (let z = 20; z <= 52; z += 1) {
    const sy = z >= MIDZ - 5 && z <= MIDZ + 5 ? NIP_Y : TABLE_Y + 1;
    for (let x = LEFT_X + 10; x <= RIGHT_X - 10; x += 1) {
      g.set(x, sy, z, COPPER_SHEET, 'forged_metal');
    }
  }

  // =========================================================================
  // 5. RIGHT-SIDE MESHED REDUCTION GEARBOX & LARGE SPOKED CRANK FLYWHEEL
  // =========================================================================
  // Meshed upper & lower cast-iron reduction gears (x = RIGHT_X+4..RIGHT_X+6)
  for (const [gy, gr] of [[LOW_ROLL_Y, 5], [HIGH_ROLL_Y, 5]]) {
    for (let x = RIGHT_X + 4; x <= RIGHT_X + 6; x += 1) {
      for (let dy = -gr; dy <= gr; dy += 1) {
        for (let dz = -gr; dz <= gr; dz += 1) {
          const d2 = dy * dy + dz * dz;
          if (d2 > gr * gr + 1) continue;
          if (d2 >= (gr - 1) * (gr - 1) && ((Math.abs(dy) + Math.abs(dz)) % 2 === 0)) continue;
          g.set(x, gy + dy, MIDZ + dz, d2 <= 4 ? BRASS_BRIGHT : IRON_CAST, 'forged_metal');
        }
      }
    }
  }
  // Large Spoked Cast-Iron Hand-Crank Flywheel (x = RIGHT_X+9..RIGHT_X+11, R = 14)
  const FW_X = RIGHT_X + 10; // 70
  const FW_R = 14;
  for (let dy = -FW_R; dy <= FW_R; dy += 1) {
    for (let dz = -FW_R; dz <= FW_R; dz += 1) {
      const d2 = dy * dy + dz * dz;
      if (d2 > FW_R * FW_R + 2) continue;
      const isRim = d2 >= (FW_R - 2) * (FW_R - 2);
      const isSpoke = Math.abs(dy) <= 1 || Math.abs(dz) <= 1;
      const isHub = d2 <= 9;
      if (isRim || isSpoke || isHub) {
        for (let dx = -1; dx <= 1; dx += 1) {
          g.set(
            FW_X + dx,
            LOW_ROLL_Y + dy,
            MIDZ + dz,
            isHub ? BRASS_BRIGHT : isRim ? IRON_CAST : ENAMEL_SLATE,
            isHub || isRim ? 'forged_metal' : undefined
          );
        }
      }
    }
  }
  // Turned oak hand-crank grip projecting from flywheel rim (x = FW_X+2..FW_X+6)
  for (let x = FW_X + 2; x <= FW_X + 6; x += 1) {
    g.set(x, LOW_ROLL_Y + 9, MIDZ + 5, OAK_HANDLE);
    g.set(x, LOW_ROLL_Y + 10, MIDZ + 5, OAK_HANDLE);
  }

  // Fine detail props (stacked spare sheets on lower rack & brass tie bolts) gated on detail
  if (detail) {
    for (let y = 12; y <= 14; y += 1) {
      for (let z = MIDZ - 5; z <= MIDZ + 5; z += 1) {
        for (let x = LEFT_X + 8; x <= RIGHT_X - 8; x += 1) {
          g.set(x, y, z, y === 14 ? COPPER_SHEET : STEEL_MID, 'forged_metal');
        }
      }
    }
    for (const bx of [LEFT_X - 3, RIGHT_X + 3]) {
      for (const bz of [MIDZ - 12, MIDZ + 12]) {
        g.set(bx, 3, bz, BRASS_BRIGHT, 'forged_metal');
      }
    }
  }

  // Brass cloth bars on left upright & front feed table edge
  for (let z = MIDZ - 6; z <= MIDZ + 6; z += 1) {
    g.set(LEFT_X - 5, 36, z, BRASS_BRIGHT, 'forged_metal');
    if (z === MIDZ - 6 || z === MIDZ + 6) g.set(LEFT_X - 4, 36, z, BRASS_BRIGHT, 'forged_metal');
  }
  for (let x = MIDX - 6; x <= MIDX + 6; x += 1) {
    g.set(x, TABLE_Y - 1, 59, BRASS_BRIGHT, 'forged_metal');
  }

  // =========================================================================
  // 6. SIDE-HANGING OIL-WIPE WORKSHOP CLOTHS (2 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Oiled workshop rag draped on left upright brass rail
    Object.freeze({
      position: Object.freeze([toX(LEFT_X - 5.4), toY(27.0), toZ(MIDZ)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x9c927d,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.3,
    }),
    // Dark grease-wipe cloth hanging from front feed table lip
    Object.freeze({
      position: Object.freeze([toX(MIDX), toY(33.5), toZ(59.4)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      tint: 0x525962,
      pin: 'top',
      amplitude: 0.025,
      phase: 1.5,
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
