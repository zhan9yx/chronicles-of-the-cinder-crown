/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/at4_01_copper_wire_drawbench.js
 * Stage 2 Atomic Asset Session 4 AT4-01 #6: `c11_mch_copper_wire_drawbench` (铜丝拉拔绞机).
 * Fine-metalworking copper wire drawbench (`VS = 0.02`, grounded cleanly at `minY = 0`) featuring
 * a heavy mortise-and-tenon oak long frame, twin inlaid steel slide rails, left pay-off copper
 * rod reel stand, central bolted multi-hole hardened steel drawplate mount, sliding tensioning
 * tongs, right hand-cranked ratchet capstan winding drum, small copper tallow-lubricant pot,
 * spool tray aligned to `spool_tray_surface`, and hanging leather heat-guard cloths
 * (`clothParts >= 1`, `pin: 'top'`), with zero static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_copper_wire_drawbench';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 112;
const H = 76;
const D = 56;

export const spec = Object.freeze({
  id: entryId,
  name: '铜丝拉拔绞机',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_copper_wire_drawbench_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_copper_wire_drawbench_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: -0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.04 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'wire_drawbench_station',
    kind: 'station',
    domain: 'metalworking',
    socket: 'sock_c11_mch_copper_wire_drawbench_operator',
    at: [0, 0.88, 0],
  },
  {
    id: 'spool_tray_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_copper_wire_drawbench_assistant',
    at: [0.56, 0.84, 0],
    clearanceM: [0.46, 0.28, 0.42],
    accepts: ['copper_rod', 'copper_wire_spool', 'draw_plate'],
  }
);

function oakTimber(baseHex, darkHex) {
  const hi = shadeColorHex(baseHex, 1.07);
  return (x, y, z) => {
    const plank = ((x >> 3) + (z >> 2)) & 1;
    if ((z & 3) === 0 && (y & 3) === 0) return darkHex;
    return plank ? baseHex : hi;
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

  const OAK_MID = 0x6e4b2e;
  const OAK_DARK = 0x4b311d;
  const OAK_DEEP = 0x382414;
  const IRON_CAST = 0x333840;
  const STEEL_BRIGHT = 0x7c8694;
  const COPPER_BRIGHT = 0xc9763c;
  const COPPER_AGED = 0x995a32;
  const BRASS_WARM = 0xc29947;

  const wood = oakTimber(OAK_MID, OAK_DARK);

  // Drawbench footprint: x = 10..101 (92 vox = 1.84m), z = 14..41 (28 vox = 0.56m), deck top y = 41 (0.84m)
  const X0 = 10;
  const X1 = 101;
  const Z0 = 14;
  const Z1 = 41;
  const MIDZ = 27;
  const DECK_Y = 41;

  // =========================================================================
  // 1. HEAVY MORTISE-AND-TENON OAK LONG FRAME (gy = 0..DECK_Y)
  // =========================================================================
  const legXs = [X0 + 2, 54, X1 - 6];
  const legZs = [Z0 + 1, Z1 - 5];
  for (const lx of legXs) {
    for (const lz of legZs) {
      for (let y = 0; y <= DECK_Y - 2; y += 1) {
        const isIronFoot = y <= 2;
        for (let dz = 0; dz < 5; dz += 1) {
          for (let dx = 0; dx < 5; dx += 1) {
            g.set(lx + dx, y, lz + dz, isIronFoot ? IRON_CAST : OAK_DARK, isIronFoot ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }

  // Lower H-stretchers & spare copper-rod storage shelf (gy = 10..14)
  for (let x = X0 + 4; x <= X1 - 4; x += 1) {
    for (let y = 10; y <= 13; y += 1) {
      for (let dz = 0; dz < 3; dz += 1) {
        g.set(x, y, Z0 + 2 + dz, OAK_DARK);
        g.set(x, y, Z1 - 4 + dz, OAK_DARK);
      }
    }
  }
  for (const lx of legXs) {
    for (let z = Z0 + 2; z <= Z1 - 2; z += 1) {
      for (let y = 10; y <= 13; y += 1) {
        for (let dx = 1; dx <= 3; dx += 1) {
          g.set(lx + dx, y, z, OAK_DARK);
        }
      }
    }
  }
  // Lower plank shelf with spare copper rods
  for (let z = Z0 + 6; z <= Z1 - 6; z += 1) {
    for (let x = X0 + 8; x <= X1 - 8; x += 1) {
      g.set(x, 13, z, wood(x, 13, z));
    }
  }
  if (detail) {
    for (const rz of [MIDZ - 4, MIDZ, MIDZ + 4]) {
      for (let x = X0 + 14; x <= X1 - 14; x += 1) {
        g.set(x, 14, rz, COPPER_AGED, 'forged_metal');
      }
    }
  }

  // Upper apron beams & thick oak workbench deck (gy = 35..DECK_Y)
  for (let x = X0 + 2; x <= X1 - 2; x += 1) {
    for (let y = 35; y <= 38; y += 1) {
      for (let dz = 0; dz < 3; dz += 1) {
        g.set(x, y, Z0 + 1 + dz, OAK_DARK);
        g.set(x, y, Z1 - 3 + dz, OAK_DARK);
      }
    }
  }
  for (let y = 39; y <= DECK_Y; y += 1) {
    for (let z = Z0; z <= Z1; z += 1) {
      for (let x = X0; x <= X1; x += 1) {
        const isTrim = y === DECK_Y && (x === X0 || x === X1 || z === Z0 || z === Z1);
        g.set(x, y, z, isTrim ? OAK_DEEP : wood(x, y, z));
      }
    }
  }

  // Twin inlaid hardened steel slide rails along draw channel (x = 24..74, z = MIDZ-5 & MIDZ+5)
  for (let x = 24; x <= 74; x += 1) {
    for (const rz of [MIDZ - 5, MIDZ + 5]) {
      g.set(x, DECK_Y, rz, STEEL_BRIGHT, 'forged_metal');
      g.set(x, DECK_Y + 1, rz, STEEL_BRIGHT, 'forged_metal');
      g.set(x, DECK_Y + 1, rz + (rz < MIDZ ? -1 : 1), IRON_CAST, 'forged_metal');
    }
  }

  // =========================================================================
  // 2. LEFT PAY-OFF COPPER ROD REEL STAND (x = 12..25, y = DECK_Y+1..62)
  // =========================================================================
  const REEL_X = 18;
  const REEL_Y = DECK_Y + 13; // 54
  for (const uz of [MIDZ - 9, MIDZ + 9]) {
    for (let y = DECK_Y + 1; y <= REEL_Y + 3; y += 1) {
      const hw = y < DECK_Y + 5 ? 3 : 2;
      for (let dx = -hw; dx <= hw; dx += 1) {
        g.set(REEL_X + dx, y, uz, y >= REEL_Y - 1 ? IRON_CAST : OAK_DARK, y >= REEL_Y - 1 ? 'forged_metal' : undefined);
        g.set(REEL_X + dx, y, uz + (uz < MIDZ ? -1 : 1), OAK_DARK);
      }
    }
  }
  // Horizontal iron reel spindle & coiled raw copper rod
  for (let z = MIDZ - 10; z <= MIDZ + 10; z += 1) {
    g.set(REEL_X, REEL_Y, z, IRON_CAST, 'forged_metal');
    g.set(REEL_X, REEL_Y + 1, z, IRON_CAST, 'forged_metal');
  }
  for (let z = MIDZ - 7; z <= MIDZ + 7; z += 1) {
    const isFlange = z <= MIDZ - 6 || z >= MIDZ + 6;
    const rad = isFlange ? 8 : 6;
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= rad * rad && d2 >= 6) {
          g.set(
            REEL_X + dx,
            REEL_Y + dy,
            z,
            isFlange ? OAK_DEEP : ((z & 1) ? COPPER_BRIGHT : COPPER_AGED),
            isFlange ? undefined : 'forged_metal'
          );
        }
      }
    }
  }

  // =========================================================================
  // 3. CENTER MULTI-HOLE HARDENED STEEL DRAWPLATE MOUNT (x = 42..48, y = DECK_Y+1..57)
  // =========================================================================
  const DIE_X = 45;
  const WIRE_Y = DECK_Y + 8; // 49
  for (let y = DECK_Y + 1; y <= DECK_Y + 15; y += 1) {
    for (let z = MIDZ - 8; z <= MIDZ + 8; z += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const isBase = y <= DECK_Y + 3;
        const isPillar = Math.abs(z - MIDZ) >= 5;
        const isPlate = dx === 0 && Math.abs(z - MIDZ) <= 4 && y >= DECK_Y + 4 && y <= DECK_Y + 13;
        const isHole = isPlate && y === WIRE_Y && (z === MIDZ || z === MIDZ - 3 || z === MIDZ + 3);
        if (isHole) continue;
        if (isBase || isPillar) {
          g.set(DIE_X + dx, y, z, IRON_CAST, 'forged_metal');
        } else if (isPlate) {
          g.set(DIE_X + dx, y, z, STEEL_BRIGHT, 'forged_metal');
        }
      }
    }
  }
  // Top clamping crossbar & brass tension screws
  for (let z = MIDZ - 8; z <= MIDZ + 8; z += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      g.set(DIE_X + dx, DECK_Y + 16, z, IRON_CAST, 'forged_metal');
    }
  }
  for (const bz of [MIDZ - 6, MIDZ + 6]) {
    g.set(DIE_X, DECK_Y + 17, bz, BRASS_WARM, 'forged_metal');
    g.set(DIE_X, DECK_Y + 18, bz, BRASS_WARM, 'forged_metal');
  }

  // =========================================================================
  // 4. SLIDING TENSIONING TONGS, COPPER WIRE & RIGHT RATCHET CAPSTAN DRUM
  // =========================================================================
  // Copper wire stretched taut from pay-off reel -> drawplate -> tensioning tongs -> capstan drum
  for (let x = REEL_X + 6; x <= 74; x += 1) {
    const wy = x < DIE_X ? WIRE_Y + Math.round(((DIE_X - x) / (DIE_X - REEL_X)) * 3) : WIRE_Y;
    g.set(x, wy, MIDZ, COPPER_BRIGHT, 'forged_metal');
    if (x < DIE_X) g.set(x, wy + 1, MIDZ, COPPER_AGED, 'forged_metal');
  }

  // Sliding forged-iron tensioning draw-tongs riding on the steel rails (x = 55..63)
  for (let x = 55; x <= 63; x += 1) {
    for (let z = MIDZ - 6; z <= MIDZ + 6; z += 1) {
      const isRunner = Math.abs(z - MIDZ) >= 4;
      const isJaw = Math.abs(z - MIDZ) <= 2 && x <= 59;
      if (isRunner) {
        g.set(x, DECK_Y + 2, z, IRON_CAST, 'forged_metal');
        g.set(x, DECK_Y + 3, z, IRON_CAST, 'forged_metal');
      }
      if (isJaw) {
        g.set(x, WIRE_Y - 1, z, STEEL_BRIGHT, 'forged_metal');
        g.set(x, WIRE_Y + 1, z, STEEL_BRIGHT, 'forged_metal');
      }
    }
  }
  for (let z = MIDZ - 5; z <= MIDZ + 5; z += 1) {
    g.set(60, DECK_Y + 4, z, IRON_CAST, 'forged_metal');
    g.set(61, DECK_Y + 4, z, IRON_CAST, 'forged_metal');
    if (Math.abs(z - MIDZ) <= 2) {
      for (let y = DECK_Y + 5; y <= WIRE_Y; y += 1) {
        g.set(60, y, z, IRON_CAST, 'forged_metal');
      }
    }
  }

  // Right Hand-Cranked Ratchet Capstan Winding Drum (x = 70..82, y = DECK_Y+1..60)
  const CAP_X = 76;
  const CAP_Y = DECK_Y + 10; // 51
  for (const cz of [MIDZ - 9, MIDZ + 9]) {
    for (let y = DECK_Y + 1; y <= CAP_Y + 3; y += 1) {
      const hw = y < DECK_Y + 5 ? 4 : 3;
      for (let dx = -hw; dx <= hw; dx += 1) {
        g.set(CAP_X + dx, y, cz, IRON_CAST, 'forged_metal');
        g.set(CAP_X + dx, y, cz + (cz < MIDZ ? -1 : 1), IRON_CAST, 'forged_metal');
      }
    }
  }
  // Capstan drum shaft, copper wire windings & toothed ratchet wheel
  for (let z = MIDZ - 11; z <= Z1 + 2; z += 1) {
    g.set(CAP_X, CAP_Y, z, STEEL_BRIGHT, 'forged_metal');
    g.set(CAP_X, CAP_Y + 1, z, STEEL_BRIGHT, 'forged_metal');
  }
  for (let z = MIDZ - 7; z <= MIDZ + 7; z += 1) {
    const isRatchet = z >= MIDZ + 5;
    const rad = isRatchet ? 7 : 5;
    for (let dy = -rad; dy <= rad; dy += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad + 1) continue;
        if (isRatchet && d2 >= (rad - 1) * (rad - 1) && ((Math.abs(dx) + Math.abs(dy)) % 2 === 0)) continue;
        g.set(
          CAP_X + dx,
          CAP_Y + dy,
          z,
          isRatchet ? IRON_CAST : ((z & 1) ? COPPER_BRIGHT : COPPER_AGED),
          'forged_metal'
        );
      }
    }
  }
  // Front hand-crank arm & turned oak handle (z = Z1+2..Z1+6)
  for (let dy = 0; dy <= 9; dy += 1) {
    g.set(CAP_X, CAP_Y + dy, Z1 + 2, IRON_CAST, 'forged_metal');
    g.set(CAP_X + 1, CAP_Y + dy, Z1 + 2, IRON_CAST, 'forged_metal');
  }
  for (let z = Z1 + 3; z <= Z1 + 7; z += 1) {
    g.set(CAP_X, CAP_Y + 8, z, OAK_MID);
    g.set(CAP_X + 1, CAP_Y + 8, z, OAK_MID);
    g.set(CAP_X, CAP_Y + 9, z, OAK_DARK);
    g.set(CAP_X + 1, CAP_Y + 9, z, OAK_DARK);
  }

  // =========================================================================
  // 5. RIGHT SPOOL TRAY LIP, COPPER LUBRICANT POT & DETAIL PROPS (x = 85..100)
  // =========================================================================
  for (let z = Z0 + 1; z <= Z1 - 1; z += 1) {
    for (let x = 85; x <= X1 - 1; x += 1) {
      const isRim = x === 85 || x === X1 - 1 || z === Z0 + 1 || z === Z1 - 1;
      if (isRim) {
        g.set(x, DECK_Y + 1, z, OAK_DEEP);
        g.set(x, DECK_Y + 2, z, OAK_DARK);
      }
    }
  }
  if (detail) {
    // Small copper tallow-lubricant grease pot next to drawplate (x = 34..38, z = Z0+4..Z0+8)
    for (let y = DECK_Y + 1; y <= DECK_Y + 6; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (dx * dx + dz * dz <= 5) {
            g.set(36 + dx, y, Z0 + 6 + dz, y === DECK_Y + 6 ? BRASS_WARM : COPPER_BRIGHT, 'forged_metal');
          }
        }
      }
    }
    // Forged iron corner tie brackets on upper oak apron
    for (const bx of [X0 + 2, X1 - 3]) {
      for (let y = 35; y <= 40; y += 1) {
        g.set(bx, y, Z0, IRON_CAST, 'forged_metal');
        g.set(bx, y, Z1, IRON_CAST, 'forged_metal');
      }
    }
  }

  // Brass rail on front-left apron & right end for hanging heat-guard leather cloth
  for (let x = 22; x <= 38; x += 1) {
    g.set(x, 37, Z1 + 2, BRASS_WARM, 'forged_metal');
    if (x === 22 || x === 38) g.set(x, 37, Z1 + 1, BRASS_WARM, 'forged_metal');
  }
  for (let z = MIDZ - 6; z <= MIDZ + 6; z += 1) {
    g.set(X1 + 2, 37, z, BRASS_WARM, 'forged_metal');
    if (z === MIDZ - 6 || z === MIDZ + 6) g.set(X1 + 1, 37, z, BRASS_WARM, 'forged_metal');
  }

  // =========================================================================
  // 6. SIDE-HANGING HEAT-GUARD LEATHER APRON & WIPE CLOTH (2 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Heavy stitched heat-guard leather apron hanging from front-left brass rail
    Object.freeze({
      position: Object.freeze([toX(30), toY(27.5), toZ(Z1 + 2.4)]),
      size: Object.freeze([+(15 * VS).toFixed(4), +(19 * VS).toFixed(4)]),
      tint: 0x6b4730,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.3,
    }),
    // Oiled linen wire-wiping cloth hanging from right-end brass rail
    Object.freeze({
      position: Object.freeze([toX(X1 + 2.4), toY(29.0), toZ(MIDZ)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(15 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x9e947e,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.4,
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
