/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/at4_02_pottery_kick_throw_wheel.js
 * Stage 2 Atomic Asset Session 4 AT4-02 #6: `c11_mch_pottery_kick_throw_wheel` (陶艺脚踏坯轮).
 * Traditional pottery workshop timber-framed kick throwing wheel (`VS = 0.02`, grounded cleanly at
 * `minY = 0`) featuring a heavy mortise-and-tenon oak frame with integrated curved potter's seat,
 * massive lower stone-and-iron kick flywheel on a vertical iron spindle, upper wooden throwing
 * wheelhead with a partially thrown raw clay vessel inside a dry annular splash pan
 * (`spec.waterBasin`, zero static water voxels), right-side greenware drying shelf aligned to
 * `greenware_shelf_surface`, and hanging clay-wipe hand cloths (`clothParts >= 1`, `pin: 'top'`),
 * with zero static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_pottery_kick_throw_wheel';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 96;
const H = 64;
const D = 64;

export const spec = Object.freeze({
  id: entryId,
  name: '陶艺脚踏坯轮',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.72,
    rimY: 0.84,
    outlets: Object.freeze(['slip_splash_pan']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_pottery_kick_throw_wheel_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.84, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_pottery_kick_throw_wheel_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.84, z: -0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.02 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'pottery_wheel_station',
    kind: 'station',
    domain: 'pottery',
    socket: 'sock_c11_mch_pottery_kick_throw_wheel_operator',
    at: [0, 0.84, 0],
  },
  {
    id: 'greenware_shelf_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_pottery_kick_throw_wheel_assistant',
    at: [0.46, 0.82, 0],
    clearanceM: [0.42, 0.28, 0.42],
    accepts: ['wet_clay', 'unfired_pot', 'glaze_jar'],
  }
);

function oakFrame(baseHex, darkHex) {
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

  // Pottery Workshop Palette (2 voxel materials: default oak/stone/clay + forged_metal iron/brass)
  const OAK_MID = 0x765436;
  const OAK_DARK = 0x523822;
  const OAK_WARM = 0x8d6744;
  const STONE_WHEEL = 0x5d6269;
  const STONE_DARK = 0x41464d;
  const CLAY_RAW = 0xa87858;
  const CLAY_WET = 0x8f6246;
  const IRON_DARK = 0x333840;
  const BRASS_BAND = 0xb58f44;

  const wood = oakFrame(OAK_MID, OAK_DARK);

  // Frame span: x = 12..84 (73 vox = 1.46m), z = 15..47 (33 vox = 0.66m)
  const X0 = 12;
  const WHEEL_CX = 38;
  const SHELF_X0 = 56;
  const X1 = 84;
  const Z0 = 15;
  const Z1 = 47;
  const MIDZ = 31;
  const PAN_FLOOR_Y = 36; // 0.72m (spec.waterBasin.floorY)
  const PAN_RIM_Y = 42;   // 0.84m (spec.waterBasin.rimY)

  // =========================================================================
  // 1. HEAVY MORTISE-AND-TENON TIMBER FRAME & INTEGRATED CURVED BENCH (gy = 0..41)
  // =========================================================================
  // Six sturdy timber posts grounded cleanly to gy = 0
  const postDefs = [
    [X0 + 1, Z0 + 5, 28],
    [X0 + 1, Z1 - 9, 28],
    [WHEEL_CX - 15, Z0 + 1, 38],
    [WHEEL_CX - 15, Z1 - 5, 38],
    [SHELF_X0, Z0 + 1, 41],
    [SHELF_X0, Z1 - 5, 41],
    [X1 - 4, Z0 + 1, 41],
    [X1 - 4, Z1 - 5, 41],
  ];
  for (const [px, pz, topY] of postDefs) {
    for (let y = 0; y <= topY; y += 1) {
      const isShoe = y <= 1;
      for (let dz = 0; dz < 4; dz += 1) {
        for (let dx = 0; dx < 4; dx += 1) {
          g.set(px + dx, y, pz + dz, isShoe ? IRON_DARK : OAK_DARK, isShoe ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // Lower horizontal stretcher rails (gy = 2..4) tying seat, wheel frame, and drying shelf
  for (let x = X0 + 2; x <= X1 - 2; x += 1) {
    for (let y = 2; y <= 4; y += 1) {
      for (let dz = 0; dz < 3; dz += 1) {
        g.set(x, y, Z0 + 2 + dz, OAK_DARK);
        g.set(x, y, Z1 - 4 + dz, OAK_DARK);
      }
    }
  }
  for (const bx of [WHEEL_CX - 14, WHEEL_CX, SHELF_X0 + 1, X1 - 3]) {
    for (let z = Z0 + 2; z <= Z1 - 2; z += 1) {
      for (let y = 2; y <= 4; y += 1) {
        g.set(bx, y, z, OAK_DARK);
        g.set(bx + 1, y, z, OAK_DARK);
      }
    }
  }

  // Integrated Curved Potter's Seat (x = X0..X0+11, y = 26..28, z = Z0+5..Z1-5)
  for (let z = Z0 + 5; z <= Z1 - 5; z += 1) {
    const dz = Math.abs(z - MIDZ);
    const curveBack = Math.floor((dz * dz) / 36);
    for (let x = X0; x <= X0 + 11 - curveBack; x += 1) {
      for (let y = 26; y <= 28; y += 1) {
        g.set(x, y, z, y === 28 ? wood(x, y, z) : OAK_DARK);
      }
    }
  }
  // Angled seat side braces connecting seat to wheel frame
  for (let x = X0 + 6; x <= WHEEL_CX - 14; x += 1) {
    for (let y = 24; y <= 26; y += 1) {
      g.set(x, y, Z0 + 6, OAK_DARK);
      g.set(x, y, Z1 - 6, OAK_DARK);
    }
  }

  // =========================================================================
  // 2. LOWER HEAVY STONE-AND-IRON KICK FLYWHEEL & VERTICAL IRON SPINDLE
  // =========================================================================
  // Grounded iron thrust-bearing foot block at (WHEEL_CX, MIDZ, gy = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (dx * dx + dz * dz <= 10) {
          g.set(WHEEL_CX + dx, y, MIDZ + dz, IRON_DARK, 'forged_metal');
        }
      }
    }
  }
  // Vertical forged-iron central spindle shaft (gy = 3..41)
  for (let y = 3; y <= PAN_RIM_Y - 1; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 1) {
          g.set(WHEEL_CX + dx, y, MIDZ + dz, IRON_DARK, 'forged_metal');
        }
      }
    }
  }
  // Heavy Kick Flywheel Disk (y = 7..12, R = 13 voxels = 0.52m diameter)
  const FW_R = 13;
  for (let y = 7; y <= 12; y += 1) {
    for (let dz = -FW_R; dz <= FW_R; dz += 1) {
      for (let dx = -FW_R; dx <= FW_R; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > FW_R * FW_R + 2) continue;
        const onRim = d2 >= (FW_R - 1.5) * (FW_R - 1.5);
        const isIronBand = onRim && (y === 9 || y === 10);
        g.set(
          WHEEL_CX + dx,
          y,
          MIDZ + dz,
          isIronBand ? IRON_DARK : onRim ? STONE_DARK : STONE_WHEEL,
          isIronBand ? 'forged_metal' : undefined
        );
      }
    }
  }

  // =========================================================================
  // 3. DRY ANNULAR SLIP SPLASH PAN (floorY = 0.72m, rimY = 0.84m, ZERO WATER VOXELS)
  //    & UPPER WOODEN THROWING WHEELHEAD + PARTIALLY THROWN CLAY VESSEL
  // =========================================================================
  // Support tabletop deck cradling the splash pan (x = WHEEL_CX-15..SHELF_X0, y = 34..36)
  for (let y = 34; y <= PAN_FLOOR_Y; y += 1) {
    for (let z = Z0 + 1; z <= Z1 - 1; z += 1) {
      for (let x = WHEEL_CX - 15; x <= SHELF_X0; x += 1) {
        g.set(x, y, z, y === PAN_FLOOR_Y ? wood(x, y, z) : OAK_DARK);
      }
    }
  }
  // Annular dry stone/wood splash basin rim (y = 36..42, R = 14..15, hollow inside, ZERO water!)
  const PAN_R = 15;
  for (let y = PAN_FLOOR_Y; y <= PAN_RIM_Y; y += 1) {
    for (let dz = -PAN_R; dz <= PAN_R; dz += 1) {
      for (let dx = -PAN_R; dx <= PAN_R; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > PAN_R * PAN_R + 2) continue;
        const onWall = d2 >= (PAN_R - 2) * (PAN_R - 2);
        if (y === PAN_FLOOR_Y) {
          g.set(WHEEL_CX + dx, y, MIDZ + dz, STONE_DARK);
        } else if (onWall) {
          const isRimCap = y === PAN_RIM_Y;
          g.set(WHEEL_CX + dx, y, MIDZ + dz, isRimCap ? OAK_WARM : STONE_WHEEL);
        }
      }
    }
  }
  // Dry slip-drain spout (`slip_splash_pan`) projecting slightly on rear rim
  for (let z = MIDZ - PAN_R - 2; z <= MIDZ - PAN_R; z += 1) {
    g.set(WHEEL_CX - 1, PAN_FLOOR_Y + 1, z, STONE_DARK);
    g.set(WHEEL_CX + 1, PAN_FLOOR_Y + 1, z, STONE_DARK);
    g.set(WHEEL_CX, PAN_FLOOR_Y, z, STONE_DARK);
  }

  // Upper Wooden Throwing Wheelhead (y = 39..41, R = 8)
  const HEAD_R = 8;
  for (let y = 39; y <= 41; y += 1) {
    for (let dz = -HEAD_R; dz <= HEAD_R; dz += 1) {
      for (let dx = -HEAD_R; dx <= HEAD_R; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > HEAD_R * HEAD_R + 1) continue;
        const isRing = y === 41 && (Math.abs(Math.sqrt(d2) - 4) < 0.6 || Math.abs(Math.sqrt(d2) - 7) < 0.6);
        g.set(WHEEL_CX + dx, y, MIDZ + dz, isRing ? OAK_DARK : OAK_WARM);
      }
    }
  }
  // Partially thrown raw clay amphora/bowl centered on wheelhead (y = 42..49)
  for (let y = 42; y <= 49; y += 1) {
    const t = (y - 42) / 7;
    const outerR = 3.2 + Math.sin(t * Math.PI * 0.85) * 1.8;
    const innerR = Math.max(0, outerR - 1.4);
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.sqrt(dx * dx + dz * dz);
        if (r <= outerR && (y <= 43 || r >= innerR)) {
          g.set(WHEEL_CX + dx, y, MIDZ + dz, (y & 1) ? CLAY_RAW : CLAY_WET);
        }
      }
    }
  }

  // =========================================================================
  // 4. RIGHT-SIDE GREENWARE DRYING SHELF (aligned to `greenware_shelf_surface` at y = 0.82m)
  // =========================================================================
  // Upper drying deck (x = SHELF_X0..X1, y = 39..41, top = 41 -> 0.82m)
  for (let y = 39; y <= 41; y += 1) {
    for (let z = Z0 + 1; z <= Z1 - 1; z += 1) {
      for (let x = SHELF_X0; x <= X1; x += 1) {
        const isTrim = y === 41 && (x === X1 || z === Z0 + 1 || z === Z1 - 1);
        g.set(x, y, z, isTrim ? OAK_DARK : wood(x, y, z));
      }
    }
  }
  // Lower clay-block & tool storage shelf (x = SHELF_X0+1..X1-1, y = 14..16)
  for (let y = 14; y <= 15; y += 1) {
    for (let z = Z0 + 2; z <= Z1 - 2; z += 1) {
      for (let x = SHELF_X0 + 1; x <= X1 - 1; x += 1) {
        g.set(x, y, z, wood(x, y, z));
      }
    }
  }

  // Fine detail props (unfired clay pots on lower shelf, raw clay block, brass bolts) gated on detail
  if (detail) {
    // Raw wedged clay block on lower shelf
    for (let y = 16; y <= 22; y += 1) {
      for (let z = Z0 + 6; z <= Z0 + 14; z += 1) {
        for (let x = SHELF_X0 + 6; x <= SHELF_X0 + 14; x += 1) {
          g.set(x, y, z, CLAY_WET);
        }
      }
    }
    // Two unfired greenware bowls drying on lower shelf
    for (const [px, pz] of [[SHELF_X0 + 18, Z1 - 10], [SHELF_X0 + 9, Z1 - 10]]) {
      for (let y = 16; y <= 21; y += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -3; dx <= 3; dx += 1) {
            const r = Math.sqrt(dx * dx + dz * dz);
            if (r <= 3.2 && (y === 16 || r >= 1.8)) {
              g.set(px + dx, y, pz + dz, CLAY_RAW);
            }
          }
        }
      }
    }
    // Brass corner tie plates on frame
    for (const bx of [WHEEL_CX - 15, SHELF_X0, X1 - 4]) {
      g.set(bx + 1, 37, Z1, BRASS_BAND, 'forged_metal');
      g.set(bx + 2, 37, Z1, BRASS_BAND, 'forged_metal');
    }
  }

  // Peg bars for hanging clay-wipe hand cloths
  for (let x = SHELF_X0 + 5; x <= SHELF_X0 + 17; x += 1) {
    g.set(x, 38, Z1 + 1, OAK_DARK);
    if (x === SHELF_X0 + 5 || x === SHELF_X0 + 17) g.set(x, 38, Z1, OAK_DARK);
  }
  for (let z = MIDZ - 6; z <= MIDZ + 6; z += 1) {
    g.set(X1 + 1, 38, z, OAK_DARK);
    if (z === MIDZ - 6 || z === MIDZ + 6) g.set(X1, 38, z, OAK_DARK);
  }

  // =========================================================================
  // 5. HANGING CLAY-WIPE HAND CLOTHS (2 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Clay-smudged linen hand-wipe cloth draped on front shelf bar
    Object.freeze({
      position: Object.freeze([toX(SHELF_X0 + 11), toY(29.5), toZ(Z1 + 1.4)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      tint: 0xb5a692,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.3,
    }),
    // Potter's canvas wipe apron hanging on right shelf end
    Object.freeze({
      position: Object.freeze([toX(X1 + 1.4), toY(29.5), toZ(MIDZ)]),
      size: Object.freeze([+(11 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x8f7a66,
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
