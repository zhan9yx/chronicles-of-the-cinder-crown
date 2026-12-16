/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/at4_01_leadscrew_precision_lathe.js
 * Stage 2 Atomic Asset Session 4 AT4-01 #9: `c11_mch_leadscrew_precision_lathe` (走刀精密车床).
 * Clockmaker precision leadscrew lathe (`VS = 0.02`, grounded cleanly at `minY = 0`) featuring
 * twin flared cast-iron pedestal legs, a deep swarf chip pan, lower treadle flywheel and pitman
 * linkage, machined horizontal steel bed ways, a full-length front leadscrew with change gears,
 * left step-cone pulley headstock and three-jaw chuck turning a brass rod, center cross-slide
 * tool-post carriage with handwheels, right tailstock live center and tool tray aligned to
 * `lathe_tool_tray_surface`, and hanging oil-wipe cloths (`clothParts >= 1`, `pin: 'top'`),
 * with zero static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_leadscrew_precision_lathe';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 112;
const H = 76;
const D = 56;

export const spec = Object.freeze({
  id: entryId,
  name: '走刀精密车床',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_leadscrew_precision_lathe_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_leadscrew_precision_lathe_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: -0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.02 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'precision_lathe_station',
    kind: 'station',
    domain: 'machining',
    socket: 'sock_c11_mch_leadscrew_precision_lathe_operator',
    at: [0, 0.92, 0],
  },
  {
    id: 'lathe_tool_tray_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_leadscrew_precision_lathe_assistant',
    at: [0.56, 0.86, 0],
    clearanceM: [0.44, 0.24, 0.36],
    accepts: ['brass_rod', 'clockwork_gear', 'chisel_tool'],
  }
);

function enamelIron(baseHex) {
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

  // Clockmaker Lathe Palette (2 voxel materials: default enamel/oak/leather + forged_metal steel/brass/iron)
  const ENAMEL_GREEN = 0x2a3b37;
  const ENAMEL_DARK = 0x1e2b28;
  const OAK_TREADLE = 0x69492e;
  const LEATHER_BELT = 0x5c3c24;
  const IRON_CAST = 0x353b44;
  const STEEL_BRIGHT = 0x8994a3;
  const BRASS_BRIGHT = 0xc9a14a;
  const BRASS_AGED = 0x997834;

  const castBody = enamelIron(ENAMEL_GREEN);

  // Lathe footprint: x = 14..98 (85 vox = 1.70m), z = 15..40 (26 vox = 0.52m), bed top y = 43 (0.86m)
  const X0 = 14;
  const X1 = 98;
  const Z0 = 15;
  const Z1 = 40;
  const MIDZ = 27;
  const BED_Y = 43;
  const SPINDLE_Y = 53;

  // =========================================================================
  // 1. TWIN FLARED CAST-IRON A-FRAME PEDESTAL LEGS & SWARF CHIP PAN (gy = 0..41)
  // =========================================================================
  for (const legX of [X0 + 4, X1 - 10]) {
    for (let y = 0; y <= 37; y += 1) {
      const flare = y < 4 ? 2 : y < 12 ? 1 : 0;
      const zMin = Z0 + 1 - flare;
      const zMax = Z1 - 1 + flare;
      for (let z = zMin; z <= zMax; z += 1) {
        const isFoot = y <= 2;
        const isFrontRearLeg = z <= zMin + 3 || z >= zMax - 3;
        const isCrossWeb = y === 14 || y === 15 || y >= 33;
        if (isFoot || isFrontRearLeg || isCrossWeb) {
          for (let dx = 0; dx < 6; dx += 1) {
            const isRim = dx === 0 || dx === 5 || isFoot;
            g.set(legX + dx, y, z, isRim ? IRON_CAST : castBody(legX + dx, y, z), isRim ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }

  // Deep sheet-iron swarf chip pan spanning between legs (y = 37..40)
  for (let z = Z0; z <= Z1; z += 1) {
    for (let x = X0; x <= X1; x += 1) {
      g.set(x, 37, z, ENAMEL_DARK);
      g.set(x, 38, z, castBody(x, 38, z));
      const isLip = x <= X0 + 1 || x >= X1 - 1 || z <= Z0 + 1 || z >= Z1 - 1;
      if (isLip) {
        g.set(x, 39, z, IRON_CAST, 'forged_metal');
        g.set(x, 40, z, IRON_CAST, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 2. LOWER TREADLE FOOT-BAR, CAST-IRON FLYWHEEL & PITMAN LINKAGE (gy = 5..36)
  // =========================================================================
  // Horizontal crankshaft between pedestal legs at y = 16, z = MIDZ
  for (let x = X0 + 5; x <= X1 - 5; x += 1) {
    g.set(x, 16, MIDZ, STEEL_BRIGHT, 'forged_metal');
    g.set(x, 17, MIDZ, STEEL_BRIGHT, 'forged_metal');
  }
  // Heavy spoked cast-iron flywheel on left side (x = 26..29, centered at y = 17, z = MIDZ, R = 10)
  const FW_X = 27;
  const FW_R = 10;
  for (let dy = -FW_R; dy <= FW_R; dy += 1) {
    for (let dz = -FW_R; dz <= FW_R; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 > FW_R * FW_R + 2) continue;
      const isRim = r2 >= (FW_R - 2) * (FW_R - 2);
      const isSpoke = Math.abs(dy) <= 1 || Math.abs(dz) <= 1;
      const isHub = r2 <= 6;
      if (isRim || isSpoke || isHub) {
        for (let dx = -1; dx <= 1; dx += 1) {
          g.set(FW_X + dx, 17 + dy, MIDZ + dz, isRim ? IRON_CAST : ENAMEL_GREEN, isRim ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Oak treadle foot-bar spanning bottom front (x = 28..82, y = 5..7, z = Z1-5..Z1-2)
  for (let x = 28; x <= 82; x += 1) {
    for (let z = Z1 - 6; z <= Z1 - 2; z += 1) {
      g.set(x, 5, z, OAK_TREADLE);
      g.set(x, 6, z, OAK_TREADLE);
    }
  }
  // Treadle pivot arms back to legs & vertical forged-iron pitman connecting rod
  for (const ax of [32, 76]) {
    for (let z = Z0 + 4; z <= Z1 - 4; z += 1) {
      g.set(ax, 5, z, IRON_CAST, 'forged_metal');
      g.set(ax + 1, 5, z, IRON_CAST, 'forged_metal');
    }
  }
  for (let y = 6; y <= 17; y += 1) {
    g.set(42, y, MIDZ + 2, STEEL_BRIGHT, 'forged_metal');
    g.set(43, y, MIDZ + 2, STEEL_BRIGHT, 'forged_metal');
  }
  // Leather drive belt rising from flywheel up to headstock step-cone pulley
  for (let y = 26; y <= SPINDLE_Y; y += 1) {
    g.set(FW_X, y, MIDZ - 4, LEATHER_BELT);
    g.set(FW_X, y, MIDZ + 4, LEATHER_BELT);
  }

  // =========================================================================
  // 3. PRECISION HORIZONTAL CAST-IRON BED WAYS & LONG LEADSCREW (gy = 41..45)
  // =========================================================================
  for (let x = X0 + 2; x <= 82; x += 1) {
    for (let z = MIDZ - 6; z <= MIDZ + 6; z += 1) {
      const isWeb = Math.abs(z - MIDZ) >= 3 || (x % 8) < 2;
      for (let y = 41; y <= BED_Y; y += 1) {
        if (isWeb || y === BED_Y) {
          g.set(x, y, z, castBody(x, y, z));
        }
      }
      // Twin precision machined bright-steel V-ways
      if (Math.abs(z - MIDZ) === 4 || Math.abs(z - MIDZ) === 5) {
        g.set(x, BED_Y + 1, z, STEEL_BRIGHT, 'forged_metal');
        g.set(x, BED_Y + 2, z, Math.abs(z - MIDZ) === 4 ? STEEL_BRIGHT : IRON_CAST, 'forged_metal');
      }
    }
  }

  // Full-length threaded steel long leadscrew along front apron (x = X0+2..82, y = 42, z = MIDZ+8)
  for (let x = X0 + 2; x <= 82; x += 1) {
    g.set(x, 42, MIDZ + 8, (x & 1) ? STEEL_BRIGHT : IRON_CAST, 'forged_metal');
    if (x === X0 + 3 || x === 81) {
      for (let dz = 6; dz <= 9; dz += 1) {
        g.set(x, 42, MIDZ + dz, BRASS_AGED, 'forged_metal');
        g.set(x, 43, MIDZ + dz, BRASS_AGED, 'forged_metal');
      }
    }
  }
  // Left-end brass change-gear train linking headstock spindle to leadscrew
  for (const [gy, gr] of [[44, 3], [50, 4]]) {
    for (let dy = -gr; dy <= gr; dy += 1) {
      for (let dz = -gr; dz <= gr; dz += 1) {
        if (dy * dy + dz * dz <= gr * gr + 1) {
          g.set(X0 + 1, gy + dy, MIDZ + 6 + dz, BRASS_BRIGHT, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 4. LEFT STEP-CONE PULLEY HEADSTOCK & THREE-JAW CHUCK (x = 16..35, y = 45..61)
  // =========================================================================
  for (let y = BED_Y + 2; y <= SPINDLE_Y + 5; y += 1) {
    for (let z = MIDZ - 6; z <= MIDZ + 6; z += 1) {
      for (let x = X0 + 2; x <= X0 + 18; x += 1) {
        const isWall = x <= X0 + 5 || x >= X0 + 15 || y <= BED_Y + 4;
        if (isWall) {
          const isBearingCap = y >= SPINDLE_Y + 3 && Math.abs(z - MIDZ) <= 2;
          g.set(x, y, z, isBearingCap ? BRASS_BRIGHT : castBody(x, y, z), isBearingCap ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Main horizontal spindle shaft & 3-step bronze/iron step-cone pulley
  for (let x = X0 + 1; x <= 38; x += 1) {
    g.set(x, SPINDLE_Y, MIDZ, STEEL_BRIGHT, 'forged_metal');
    g.set(x, SPINDLE_Y + 1, MIDZ, STEEL_BRIGHT, 'forged_metal');
  }
  for (const [px0, px1, pr] of [[X0 + 6, X0 + 8, 5], [X0 + 9, X0 + 11, 4], [X0 + 12, X0 + 14, 3]]) {
    for (let x = px0; x <= px1; x += 1) {
      for (let dy = -pr; dy <= pr; dy += 1) {
        for (let dz = -pr; dz <= pr; dz += 1) {
          if (dy * dy + dz * dz <= pr * pr + 1) {
            g.set(x, SPINDLE_Y + dy, MIDZ + dz, x === px0 ? BRASS_AGED : IRON_CAST, 'forged_metal');
          }
        }
      }
    }
  }
  // Three-Jaw Steel Chuck (x = 34..38) & Turned Brass Workpiece Rod (x = 39..68)
  for (let x = 34; x <= 38; x += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (dy * dy + dz * dz <= 18) {
          const isJaw = x === 38 && (dy === 4 || (dy === -3 && Math.abs(dz) === 3));
          g.set(x, SPINDLE_Y + dy, MIDZ + dz, isJaw ? IRON_CAST : STEEL_BRIGHT, 'forged_metal');
        }
      }
    }
  }
  for (let x = 39; x <= 68; x += 1) {
    const r = x >= 46 && x <= 58 ? 1 : 2;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        if (dy * dy + dz * dz <= r * r + 1) {
          g.set(x, SPINDLE_Y + dy, MIDZ + dz, BRASS_BRIGHT, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 5. CENTER CROSS-SLIDE TOOL POST CARRIAGE WITH HANDWHEELS (x = 46..58)
  // =========================================================================
  const CAR_X = 52;
  // Carriage saddle & front apron box straddling bed ways & leadscrew
  for (let x = CAR_X - 5; x <= CAR_X + 5; x += 1) {
    for (let z = MIDZ - 7; z <= MIDZ + 9; z += 1) {
      g.set(x, BED_Y + 3, z, IRON_CAST, 'forged_metal');
      g.set(x, BED_Y + 4, z, IRON_CAST, 'forged_metal');
    }
    for (let y = 40; y <= BED_Y + 3; y += 1) {
      g.set(x, y, MIDZ + 9, castBody(x, y, MIDZ + 9));
      g.set(x, y, MIDZ + 10, IRON_CAST, 'forged_metal');
    }
  }
  // Dovetail cross-slide & brass-clamped tool post holding steel cutting chisel against workpiece
  for (let x = CAR_X - 3; x <= CAR_X + 3; x += 1) {
    for (let z = MIDZ + 1; z <= MIDZ + 8; z += 1) {
      g.set(x, BED_Y + 5, z, STEEL_BRIGHT, 'forged_metal');
      g.set(x, BED_Y + 6, z, STEEL_BRIGHT, 'forged_metal');
    }
  }
  for (let y = BED_Y + 7; y <= SPINDLE_Y + 3; y += 1) {
    for (let dz = 2; dz <= 6; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        g.set(CAR_X + dx, y, MIDZ + dz, y >= SPINDLE_Y + 2 ? BRASS_BRIGHT : IRON_CAST, 'forged_metal');
      }
    }
  }
  // Cutting chisel tip meeting the turned brass rod
  for (let z = MIDZ + 1; z <= MIDZ + 5; z += 1) {
    g.set(CAR_X, SPINDLE_Y, z, STEEL_BRIGHT, 'forged_metal');
  }
  // Front apron longitudinal handwheel & cross-slide micrometer handwheel
  for (const [hx, hy, hz, hr] of [[CAR_X - 2, 42, MIDZ + 12, 3], [CAR_X, BED_Y + 6, MIDZ + 11, 2]]) {
    for (let dy = -hr; dy <= hr; dy += 1) {
      for (let dx = -hr; dx <= hr; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= hr * hr + 1 && (d2 >= (hr - 1) * (hr - 1) || dx === 0 || dy === 0)) {
          g.set(hx + dx, hy + dy, hz, BRASS_BRIGHT, 'forged_metal');
        }
      }
    }
    g.set(hx, hy, hz - 1, STEEL_BRIGHT, 'forged_metal');
  }

  // =========================================================================
  // 6. RIGHT TAILSTOCK LIVE CENTER & PRECISION TOOL TRAY (x = 69..98)
  // =========================================================================
  for (let y = BED_Y + 2; y <= SPINDLE_Y + 3; y += 1) {
    for (let z = MIDZ - 5; z <= MIDZ + 5; z += 1) {
      for (let x = 71; x <= 79; x += 1) {
        const isBase = y <= BED_Y + 5;
        const isBody = Math.abs(z - MIDZ) <= 3 && x >= 72 && x <= 78;
        if (isBase || isBody) {
          g.set(x, y, z, castBody(x, y, z));
        }
      }
    }
  }
  // Tapered steel live center spindle & rear spoked quill handwheel
  for (let x = 68; x <= 82; x += 1) {
    g.set(x, SPINDLE_Y, MIDZ, STEEL_BRIGHT, 'forged_metal');
    if (x >= 70) g.set(x, SPINDLE_Y + 1, MIDZ, STEEL_BRIGHT, 'forged_metal');
  }
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const d2 = dy * dy + dz * dz;
      if (d2 <= 10 && (d2 >= 4 || dy === 0 || dz === 0)) {
        g.set(83, SPINDLE_Y + dy, MIDZ + dz, BRASS_BRIGHT, 'forged_metal');
      }
    }
  }

  // Right-End Precision Tool Tray aligned to `lathe_tool_tray_surface` (x = 81..98, y = 41..44, ~0.86m)
  for (let z = Z0 + 1; z <= Z1 - 1; z += 1) {
    for (let x = 81; x <= X1 - 1; x += 1) {
      g.set(x, BED_Y - 1, z, OAK_TREADLE);
      g.set(x, BED_Y, z, OAK_TREADLE);
      const isRim = x === 81 || x === X1 - 1 || z === Z0 + 1 || z === Z1 - 1;
      if (isRim) {
        g.set(x, BED_Y + 1, z, IRON_CAST, 'forged_metal');
      }
    }
  }

  // Fine detail props (brass swarf, spare clockwork gears, calipers) gated on detail for clean LOD1 < LOD0
  if (detail) {
    for (let x = 44; x <= 62; x += 4) {
      g.set(x, 39, MIDZ - 2, BRASS_BRIGHT, 'forged_metal');
      g.set(x + 2, 39, MIDZ + 3, BRASS_AGED, 'forged_metal');
    }
    // Spare brass clockwork gear & steel chisel in tool tray corner
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (dx * dx + dz * dz <= 5) {
          g.set(93 + dx, BED_Y + 1, Z0 + 5 + dz, BRASS_BRIGHT, 'forged_metal');
        }
      }
    }
    for (let z = Z1 - 9; z <= Z1 - 3; z += 1) {
      g.set(94, BED_Y + 1, z, z > Z1 - 6 ? OAK_TREADLE : STEEL_BRIGHT, z > Z1 - 6 ? undefined : 'forged_metal');
    }
  }

  // Brass wipe-cloth hooks on front-right tray lip & right pedestal leg
  for (let x = 84; x <= 94; x += 1) {
    g.set(x, 39, Z1 + 2, BRASS_AGED, 'forged_metal');
    if (x === 84 || x === 94) g.set(x, 39, Z1 + 1, BRASS_AGED, 'forged_metal');
  }
  for (let z = MIDZ - 5; z <= MIDZ + 5; z += 1) {
    g.set(X1 + 1, 39, z, BRASS_AGED, 'forged_metal');
    if (z === MIDZ - 5 || z === MIDZ + 5) g.set(X1, 39, z, BRASS_AGED, 'forged_metal');
  }

  // =========================================================================
  // 7. SIDE-HANGING OIL-WIPE CLOTHS (2 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Oiled linen wipe cloth draped from front-right tray brass rail
    Object.freeze({
      position: Object.freeze([toX(89), toY(31.5), toZ(Z1 + 2.3)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      tint: 0xa69c86,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.4,
    }),
    // Dark workshop oil-cloth hanging on right pedestal end
    Object.freeze({
      position: Object.freeze([toX(X1 + 1.4), toY(31.5), toZ(MIDZ)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x4e555c,
      pin: 'top',
      amplitude: 0.025,
      phase: 1.6,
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
