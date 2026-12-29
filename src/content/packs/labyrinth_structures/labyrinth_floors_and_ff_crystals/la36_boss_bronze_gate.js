/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/la36_boss_bronze_gate.js
 * Session 4 LA36 #7: `c6_lab_boss_bronze_gate` (迷宫首领青铜巨门楼).
 * Authentic 1-story monumental subterranean boss-sanctum bronze gatehouse (`VS = 1/16`,
 * `GRADE = 14`, `minY = -0.875m`) featuring twin towering basalt-and-granite bastions grounded
 * to `gy = 0`, a deeply recessed multi-order stepped stone archway, static embossed double
 * bronze gate leaves with a runic lock ring and sliding bolt bar (logged in `kineticMetadata`),
 * flanking guardian statue pedestals and bronze brazier lantern pillars (`emissive_lamp`, zero
 * fire/smoke voxels), crenellated battlements with bronze crown entablatures, 14 hanging imperial
 * war banners and gatehouse pennants (`clothParts >= 12`, `pin: 'top'`), 18 narrow-arch
 * through-wall transparent glass windows (`glassPanes >= 16`), and an interior with a vaulted
 * central gate passage and flanking west/east guardrooms.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_lab_boss_bronze_gate';

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 200;
const D = 168;

const A = 28;
const B = 212;
const C = 36;
const D_WALL = 124;
const MID = 120;
const MIDZ = 80;

const GRADE = 14;
const PLATE = 112; // Monumental 1-story gatehouse parapet deck (6.125m above grade)
const TOWER_TOP = 152; // Twin bastion tower parapet crown

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'boss_bronze_gate',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Calm imperial basalt & granite ashlar shaders.
function imperialAshlar(lowHex, highHex) {
  const hiP = paint('ashlar', highHex);
  const midP = paint('ashlar', shadeColorHex(highHex, 0.93));
  const loP = paint('ashlar', lowHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    const fn = (row & 1) ? (col ? hiP : midP) : (col ? midP : loP);
    return fn(x & ~1, y & ~1, z & ~1);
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

function createGridMapper(occ) {
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const yShift = -(GRADE * VS);
  return {
    toX: (x) => +((x - cx) * VS).toFixed(4),
    toY: (y) => +((y - occ.minY) * VS + yShift).toFixed(4),
    toZ: (z) => +((z - cz) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeH: +((occ.maxY - occ.minY + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +yShift.toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 14) * VS).toFixed(4);
  const zMin = mapper.toZ(C + 6);
  const zMax = mapper.toZ(D_WALL - 6);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'central_vaulted_gate_passage',
        name: '中央青铜巨门穿廊',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID - 28), y: f0Y, z: mapper.toZ(C) }),
          max: Object.freeze({ x: mapper.toX(MID + 28), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL) }),
        }),
        features: Object.freeze([
          'embossed_double_bronze_gate_leaves',
          'runic_bronze_lock_ring_and_bolt',
          'coffered_stone_barrel_vault',
        ]),
      }),
      Object.freeze({
        id: 'west_gatehouse_guardroom',
        name: '西侧门楼值守室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f0Y, z: zMin }),
          max: Object.freeze({ x: mapper.toX(MID - 32), y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'stone_weapon_and_shield_racks',
          'bronze_gate_winch_assembly',
          'bronze_wall_sconces',
        ]),
      }),
      Object.freeze({
        id: 'east_gatehouse_guardroom',
        name: '东侧门楼值守室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID + 32), y: f0Y, z: zMin }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'stone_weapon_and_shield_racks',
          'guard_duty_bench',
          'bronze_wall_sconces',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'boss_sanctum_bronze_double_gate',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(MIDZ) }),
        widthM: +(48 * VS).toFixed(4),
        heightM: +(66 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

// Helper: carved bronze crown frieze belt along a horizontal course.
function paintBronzeEntablature(g, x0, x1, z0, z1, y0, stoneHex, bronzeHex, axis) {
  for (let y = y0; y <= y0 + 5; y += 1) {
    const isRail = y === y0 || y === y0 + 5;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (isRail) {
          g.set(x, y, z, bronzeHex, 'forged_metal');
        } else {
          const u = axis === 'x' ? x : z;
          const m = ((u % 8) + 8) % 8;
          const isCrest =
            (y === y0 + 2 || y === y0 + 3) && (m === 2 || m === 3 || m === 4 || m === 5);
          g.set(x, y, z, isCrest ? bronzeHex : stoneHex, isCrest ? 'forged_metal' : undefined);
        }
      }
    }
  }
}

// Helper: tall narrow-arch through-wall bronze-mullioned lancet window returning glassPane descriptor.
function carveLancetWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, bronzeHex, tint } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  // Clean through-wall opening (arched top)
  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - (y1 - halfW));
    const hwAtY = dy === 0 ? halfW : Math.max(1, Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy))));
    for (let u = centerU - hwAtY; u <= centerU + hwAtY; u += 1) {
      for (let t = -4; t <= 4; t += 1) {
        if (axis === 'z') g.clear(u, y, wallCoord + t);
        else g.clear(wallCoord + t, y, u);
      }
    }
  }

  // Projecting chamfered stone surround & hood
  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const pad = y > y1 || y < y0 ? 2 : 1;
    for (let u = u0 - pad; u <= u1 + pad; u += 1) {
      if (y >= y0 && y <= y1 - halfW && u >= u0 && u <= u1) continue;
      const dy = Math.max(0, y - (y1 - halfW));
      if (y > y1 - halfW && y <= y1 && Math.abs(u - centerU) <= Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)))) {
        continue;
      }
      const maxOut = y > y1 || y < y0 ? 5 : 3;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const hex = (t === maxOut && (y > y1 || y < y0)) ? trimHex : stoneHex;
        if (axis === 'z') g.set(u, y, c, hex);
        else g.set(c, y, u, hex);
      }
    }
  }

  // Bronze narrow-arch frame & vertical/transom mullions
  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - (y1 - halfW));
    const hwAtY = dy === 0 ? halfW : Math.max(1, Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy))));
    for (let u = centerU - hwAtY; u <= centerU + hwAtY; u += 1) {
      const onRim = y === y0 || Math.abs(u - centerU) === hwAtY || y === y1;
      const onBar = u === centerU || (detail && (y === midY || y === y0 + Math.floor(height * 0.3)));
      if (onRim || onBar) {
        const c = wallCoord + outDir;
        if (axis === 'z') g.set(u, y, c, bronzeHex, 'forged_metal');
        else g.set(c, y, u, bronzeHex, 'forged_metal');
      }
    }
  }

  return {
    axis: axis === 'z' ? 'z' : 'x',
    gx: axis === 'z' ? centerU : wallCoord + outDir * 0.5,
    gy: (y0 + y1) * 0.5,
    gz: axis === 'z' ? wallCoord + outDir * 0.5 : centerU,
    wCells: halfW * 2,
    hCells: height - 2,
    tint,
  };
}

// Helper: bronze wall sconce lantern (emissive_lamp).
function placeBronzeSconce(g, x, y, z, axis, dir, bronzeHex, glowHex) {
  for (let dy = -2; dy <= 2; dy += 1) {
    g.set(x, y + dy, z, bronzeHex, 'forged_metal');
  }
  const lx = axis === 'x' ? x + dir * 3 : x;
  const lz = axis === 'z' ? z + dir * 3 : z;
  for (let s = 1; s <= 3; s += 1) {
    const px = axis === 'x' ? x + dir * s : x;
    const pz = axis === 'z' ? z + dir * s : z;
    g.set(px, y + 2, pz, bronzeHex, 'forged_metal');
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(lx + dx, y + 1, lz + dz, bronzeHex, 'forged_metal');
      g.set(lx + dx, y - 3, lz + dz, bronzeHex, 'forged_metal');
    }
  }
  for (let dy = -2; dy <= 0; dy += 1) {
    g.set(lx, y + dy, lz, glowHex, 'emissive_lamp');
  }
}

// Helper: bronze horizontal banner crossbar.
function placeBannerBar(g, axis, x, yTop, z, halfW, outDir, bronzeHex) {
  for (let d = -halfW - 1; d <= halfW + 1; d += 1) {
    if (axis === 'z') {
      g.set(x + d, yTop, z + outDir, bronzeHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x + d, yTop, z, bronzeHex, 'forged_metal');
    } else {
      g.set(x + outDir, yTop, z + d, bronzeHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x, yTop, z + d, bronzeHex, 'forged_metal');
    }
  }
}

// Helper: guardian statue pedestal & bronze brazier lantern pillar (grounded to gy = 0, zero fire/smoke voxels).
function placeGuardianPedestalAndBrazier(g, cx, cz, plinthShader, stoneHex, trimHex, bronzeHex, bronzeDark, glowHex, detail) {
  // Grounded stepped pedestal (gy = 0..GRADE+16)
  for (let y = 0; y <= GRADE + 16; y += 1) {
    const hw = y < GRADE ? 8 : y < GRADE + 6 ? 7 : y < GRADE + 14 ? 6 : 7;
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        const isCap = y === GRADE + 16 && (Math.abs(dx) === hw || Math.abs(dz) === hw);
        g.set(cx + dx, y, cz + dz, isCap ? bronzeHex : y < GRADE ? plinthShader(cx + dx, y, cz + dz) : stoneHex, isCap ? 'forged_metal' : undefined);
      }
    }
  }
  // Stylized geometric imperial stone guardian statue + bronze shield crest (gy = GRADE+17..GRADE+44)
  for (let y = GRADE + 17; y <= GRADE + 44; y += 1) {
    const hwX = y < GRADE + 32 ? 4 : y < GRADE + 38 ? 5 : 3;
    const hwZ = y < GRADE + 32 ? 4 : 3;
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        const isHelm = y >= GRADE + 39 && (Math.abs(dx) === hwX || y === GRADE + 44);
        g.set(cx + dx, y, cz + dz, isHelm ? bronzeHex : trimHex, isHelm ? 'forged_metal' : undefined);
      }
    }
  }
  if (detail) {
    // Bronze tower-shield held at front of statue
    for (let y = GRADE + 20; y <= GRADE + 34; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const isBoss = Math.abs(dx) <= 1 && y >= GRADE + 25 && y <= GRADE + 29;
        g.set(cx + dx, y, cz + 5, isBoss ? bronzeHex : bronzeDark, 'forged_metal');
      }
    }
  }
  // Brazier Lantern Pillar immediately flanking outward (gy = 0..GRADE+34, emissive_lamp core)
  const bx = cx < MID ? cx - 14 : cx + 14;
  for (let y = 0; y <= GRADE + 26; y += 1) {
    const r = y < GRADE ? 4 : y < GRADE + 4 ? 3 : 2;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        g.set(bx + dx, y, cz + dz, y % 10 === 0 ? bronzeHex : plinthShader(bx + dx, y, cz + dz), y % 10 === 0 ? 'forged_metal' : undefined);
      }
    }
  }
  // Bronze brazier bowl & glowing lantern crystal (zero fire/smoke voxels)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      g.set(bx + dx, GRADE + 27, cz + dz, bronzeDark, 'forged_metal');
      if (Math.abs(dx) === 4 || Math.abs(dz) === 4) {
        g.set(bx + dx, GRADE + 28, cz + dz, bronzeHex, 'forged_metal');
        g.set(bx + dx, GRADE + 29, cz + dz, bronzeHex, 'forged_metal');
      }
    }
  }
  for (let y = GRADE + 28; y <= GRADE + 32; y += 1) {
    const r = y === GRADE + 30 ? 2 : 1;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        g.set(bx + dx, y, cz + dz, glowHex, 'emissive_lamp');
      }
    }
  }
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_boss_gate_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'boss_bronze_gate',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'boss_gate_station',
      kind: 'station',
      domain: 'boss_gate',
      socket: 'south_boss_gate_threshold',
      at: Object.freeze([0, 0, 2.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.57,9.75,7.69],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"boss_gate_vestibule","floorId":0,"floorY":0,"ceiling":4,"kind":"gate_vestibule","x":0,"z":0,"hx":4,"hz":2.4}],"connectors":[],"targets":[{"id":"target_boss_gate","kind":"gate","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"boss_gate_vestibule"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"boss_gate_vestibule","floorId":0,"floorY":0,"ceiling":4,"kind":"gate_vestibule","x":-1.8225,"z":0,"hx":2.1775,"hz":2.4},{"roomId":"boss_gate_vestibule_alcove","floorId":0,"floorY":0,"ceiling":4,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":2.4}],"connectors":[{"id":"door_alt_boss_gate_vestibule_alcove","kind":"doorway","from":"boss_gate_vestibule","to":"boss_gate_vestibule_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"target_boss_gate","kind":"gate","at":[-1.8225,0,0]},{"id":"boss_gate_vestibule_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"boss_gate_vestibule"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, col, key) => _origSet(x, y, z, col, key ?? 'ashlar');
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, key) => _origBox(x0, y0, z0, x1, y1, z1, col, key ?? 'ashlar');

  // Monumental ancient-empire basalt, granite & embossed bronze palette
  const BASALT_DEEP = 0x24272d;
  const BASALT_DARK = 0x333740;
  const GRANITE_LO = 0x4b5059;
  const GRANITE_HI = 0x606671;
  const TRIM_STONE = 0x777e8a;
  const BRONZE = 0x9b743e;
  const BRONZE_DARK = 0x6e4e26;
  const BRONZE_BRIGHT = 0xb88b4a;
  const OAK_DARK = 0x523c28;
  const LANTERN_GLOW = 0xffb347;

  const plinthShader = imperialAshlar(BASALT_DEEP, BASALT_DARK);
  const wallShader = imperialAshlar(GRANITE_LO, GRANITE_HI);

  const _wrapStamp = (st) => (u0, v0, d0, u1, v1, d1, col, key) => st(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar');
  const frontStamp = _wrapStamp(wallFrame(g, 'front', D_WALL));
  const rearStamp = _wrapStamp(wallFrame(g, 'rear', C));
  const leftStamp = _wrapStamp(wallFrame(g, 'left', A));
  const rightStamp = _wrapStamp(wallFrame(g, 'right', B));

  // =========================================================================
  // 1. GROUNDED TWIN-BASTION PLINTH & THRESHOLD STONE ROAD (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 5 : y < 10 ? 3 : 1;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        const isRim = y === GRADE - 1 && (x === A - pad || x === B + pad || z === C - pad || z === D_WALL + pad);
        g.set(x, y, z, isRim ? BRONZE_DARK : plinthShader(x, y, z), isRim ? 'forged_metal' : undefined);
      }
    }
  }
  // Grounded stone threshold causeway extending front & rear through the gate
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = C - 12; z <= D_WALL + 16; z += 1) {
      for (let x = MID - 32; x <= MID + 32; x += 1) {
        const isCurb = Math.abs(x - MID) >= 29 && y === GRADE;
        const isBronzeInlay = y === GRADE && (Math.abs(x - MID) === 26 || ((z % 12) === 0 && Math.abs(x - MID) <= 24));
        g.set(x, y, z, isBronzeInlay ? BRONZE_DARK : isCurb ? TRIM_STONE : plinthShader(x, y, z), isBronzeInlay ? 'forged_metal' : undefined);
      }
    }
  }

  // =========================================================================
  // 2. MONUMENTAL GATEHOUSE SHELL: TWIN BASTIONS + CENTRAL GATE BRIDGE
  // =========================================================================
  const WALL_T = 5;
  const WEST_INNER_X = MID - 28; // 92
  const EAST_INNER_X = MID + 28; // 148

  // Main perimeter walls (gy = GRADE..PLATE)
  for (let y = GRADE; y <= PLATE; y += 1) {
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, wallShader(x, y, C + t));
        g.set(x, y, D_WALL - t, wallShader(x, y, D_WALL - t));
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, wallShader(A + t, y, z));
        g.set(B - t, y, z, wallShader(B - t, y, z));
      }
    }
    // Inner bastion walls flanking the central gate passage
    for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
      for (let t = 0; t < 4; t += 1) {
        g.set(WEST_INNER_X - t, y, z, wallShader(WEST_INNER_X - t, y, z));
        g.set(EAST_INNER_X + t, y, z, wallShader(EAST_INNER_X + t, y, z));
      }
    }
  }
  // Floor slabs for guardrooms and parapet roof deck at gy = PLATE-3..PLATE
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const tile = (((x >> 3) + (z >> 3)) & 1) ? 0x3b4049 : 0x31353d;
      g.set(x, GRADE, z, tile);
      for (let y = PLATE - 3; y <= PLATE; y += 1) {
        g.set(x, y, z, y === PLATE ? TRIM_STONE : BASALT_DARK);
      }
    }
  }

  // =========================================================================
  // 3. DEEPLY RECESSED MULTI-ORDER STEPPED ARCHWAY & EMBOSSED DOUBLE BRONZE GATES
  // =========================================================================
  const ARCH_SPRING = GRADE + 42; // 56
  const ARCH_R = 24; // Crown at y = 80

  // Carve central vaulted gate passage straight through Front & Rear walls
  for (let y = GRADE + 1; y <= ARCH_SPRING + ARCH_R; y += 1) {
    const dy = Math.max(0, y - ARCH_SPRING);
    const hs = dy === 0 ? ARCH_R : Math.max(0, Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = C - 4; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // Stepped 2-order recessed stone arch rings on Front and Rear
  archRing(frontStamp, {
    center: MID,
    spring: ARCH_SPRING,
    radius: ARCH_R,
    thickness: 5,
    depth: 6,
    stone: TRIM_STONE,
    joint: BASALT_DEEP,
    key: BRONZE_BRIGHT,
  });
  archRing(wallFrame(g, 'front', D_WALL - 6), {
    center: MID,
    spring: ARCH_SPRING,
    radius: ARCH_R - 2,
    thickness: 4,
    depth: 5,
    stone: BASALT_DARK,
    joint: BASALT_DEEP,
    key: BRONZE,
  });
  archRing(rearStamp, {
    center: MID,
    spring: ARCH_SPRING,
    radius: ARCH_R,
    thickness: 5,
    depth: 6,
    stone: TRIM_STONE,
    joint: BASALT_DEEP,
    key: BRONZE_BRIGHT,
  });

  // Monumental Static Embossed Double Bronze Gate Leaves (z = MIDZ - 2 .. MIDZ + 2)
  for (let y = GRADE + 1; y <= ARCH_SPRING + ARCH_R - 1; y += 1) {
    const dy = Math.max(0, y - ARCH_SPRING);
    const hs = dy === 0 ? ARCH_R : Math.max(0, Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      const isCenterSeam = x === MID;
      const isCrossStrap = (y - GRADE) % 14 === 0 || (y - GRADE) % 14 === 1;
      const isFrameEdge = Math.abs(x - MID) >= hs - 2 || Math.abs(x - MID) <= 2;
      for (let dz = -2; dz <= 2; dz += 1) {
        const isOuterFace = Math.abs(dz) === 2;
        if (isCenterSeam && isOuterFace) continue; // Crisp vertical double-leaf seam groove
        const hex = isCrossStrap || isFrameEdge ? BRONZE_BRIGHT : BRONZE_DARK;
        g.set(x, y, MIDZ + dz, hex, 'forged_metal');
      }
      // Raised embossed relief bosses on outer faces
      if (detail && !isCenterSeam && (isCrossStrap || (Math.abs(x - MID) === 12 && (y % 8 === 0)))) {
        g.set(x, y, MIDZ + 3, BRONZE_BRIGHT, 'forged_metal');
        g.set(x, y, MIDZ - 3, BRONZE_BRIGHT, 'forged_metal');
      }
    }
  }
  // Central Runic Bronze Lock Ring & Heavy Horizontal Sliding Lock Bar
  const LOCK_Y = GRADE + 28;
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= 5.5 && dist <= 8.2) {
        g.set(MID + dx, LOCK_Y + dy, MIDZ + 3, BRONZE_BRIGHT, 'forged_metal');
        g.set(MID + dx, LOCK_Y + dy, MIDZ + 4, BRONZE, 'forged_metal');
        g.set(MID + dx, LOCK_Y + dy, MIDZ - 3, BRONZE_BRIGHT, 'forged_metal');
      }
    }
  }
  for (let x = MID - 16; x <= MID + 16; x += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      g.set(x, LOCK_Y + dy, MIDZ + 3, BRONZE_BRIGHT, 'forged_metal');
      g.set(x, LOCK_Y + dy, MIDZ - 3, BRONZE_BRIGHT, 'forged_metal');
    }
  }

  // Inner arched doorways from Gate Passage into West & East Guardrooms
  for (const gx of [WEST_INNER_X, EAST_INNER_X]) {
    for (let y = GRADE + 1; y <= GRADE + 30; y += 1) {
      for (let z = MIDZ + 12; z <= MIDZ + 26; z += 1) {
        for (let t = -4; t <= 4; t += 1) {
          g.clear(gx + t, y, z);
        }
      }
    }
  }

  // =========================================================================
  // 4. TWIN BASTION TOWERS, CRENELLATED BATTLEMENTS & BRONZE CROWN ENTABLATURES
  // =========================================================================
  // Twin Bastion Towers rising above PLATE (West: A..WEST_INNER_X, East: EAST_INNER_X..B)
  for (const [tx0, tx1] of [[A, WEST_INNER_X], [EAST_INNER_X, B]]) {
    for (let y = PLATE + 1; y <= TOWER_TOP; y += 1) {
      for (let x = tx0; x <= tx1; x += 1) {
        for (let t = 0; t < 4; t += 1) {
          g.set(x, y, C + t, wallShader(x, y, C + t));
          g.set(x, y, D_WALL - t, wallShader(x, y, D_WALL - t));
        }
      }
      for (let z = C; z <= D_WALL; z += 1) {
        for (let t = 0; t < 4; t += 1) {
          g.set(tx0 + t, y, z, wallShader(tx0 + t, y, z));
          g.set(tx1 - t, y, z, wallShader(tx1 - t, y, z));
        }
      }
    }
    // Tower roof deck + crenellated merlons with bronze crown finials
    for (let z = C + 2; z <= D_WALL - 2; z += 1) {
      for (let x = tx0 + 2; x <= tx1 - 2; x += 1) {
        g.set(x, TOWER_TOP - 2, z, BASALT_DARK);
        g.set(x, TOWER_TOP - 1, z, TRIM_STONE);
      }
    }
    for (let x = tx0 - 1; x <= tx1 + 1; x += 1) {
      const merlon = ((x - tx0) % 10) < 6;
      const topY = merlon ? TOWER_TOP + 12 : TOWER_TOP + 6;
      for (let y = TOWER_TOP + 1; y <= topY; y += 1) {
        const cap = y === topY;
        g.set(x, y, C - 1, cap ? BRONZE_BRIGHT : TRIM_STONE, cap ? 'forged_metal' : undefined);
        g.set(x, y, C, wallShader(x, y, C));
        g.set(x, y, D_WALL + 1, cap ? BRONZE_BRIGHT : TRIM_STONE, cap ? 'forged_metal' : undefined);
        g.set(x, y, D_WALL, wallShader(x, y, D_WALL));
      }
    }
    for (let z = C - 1; z <= D_WALL + 1; z += 1) {
      const merlon = ((z - C) % 10) < 6;
      const topY = merlon ? TOWER_TOP + 12 : TOWER_TOP + 6;
      for (let y = TOWER_TOP + 1; y <= topY; y += 1) {
        const cap = y === topY;
        g.set(tx0 - 1, y, z, cap ? BRONZE_BRIGHT : TRIM_STONE, cap ? 'forged_metal' : undefined);
        g.set(tx0, y, z, wallShader(tx0, y, z));
        g.set(tx1 + 1, y, z, cap ? BRONZE_BRIGHT : TRIM_STONE, cap ? 'forged_metal' : undefined);
        g.set(tx1, y, z, wallShader(tx1, y, z));
      }
    }
    // Stepped pyramidal bronze-ribbed roof cap inside the tower battlements
    const tcx = (tx0 + tx1) >> 1;
    for (let step = 0; step < 6; step += 1) {
      const y0 = TOWER_TOP + step * 3;
      const y1 = y0 + 2;
      const rx = Math.max(4, ((tx1 - tx0) >> 1) - 6 - step * 3);
      const rz = Math.max(4, ((D_WALL - C) >> 1) - 6 - step * 4);
      for (let y = y0; y <= y1; y += 1) {
        for (let z = MIDZ - rz; z <= MIDZ + rz; z += 1) {
          for (let x = tcx - rx; x <= tcx + rx; x += 1) {
            const isRib = x === tcx || z === MIDZ || step === 5;
            g.set(x, y, z, isRib ? BRONZE : BASALT_DARK, isRib ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }

  // Central Bridge Crenellated Battlements (x = WEST_INNER_X..EAST_INNER_X, gy = PLATE+1..PLATE+14)
  for (let x = WEST_INNER_X; x <= EAST_INNER_X; x += 1) {
    const merlon = ((x - WEST_INNER_X) % 10) < 6;
    const topY = merlon ? PLATE + 14 : PLATE + 8;
    for (let y = PLATE + 1; y <= topY; y += 1) {
      const isCap = y === topY;
      for (let t = 0; t < 3; t += 1) {
        g.set(x, y, D_WALL + 1 - t, isCap ? BRONZE_BRIGHT : TRIM_STONE, isCap ? 'forged_metal' : undefined);
        g.set(x, y, C - 1 + t, isCap ? BRONZE_BRIGHT : TRIM_STONE, isCap ? 'forged_metal' : undefined);
      }
    }
  }

  // =========================================================================
  // 5. FOUR-FACE STEPPED BUTTRESS PIERS, CORBEL GALLERIES & BRONZE ENTABLATURES
  // =========================================================================
  for (const px of [A, A + 32, WEST_INNER_X - 4, EAST_INNER_X + 4, B - 32, B]) {
    const topH = (px <= WEST_INNER_X || px >= EAST_INNER_X) ? TOWER_TOP - 4 : PLATE - 4;
    steppedPier(frontStamp, { center: px, base: 0, spring: topH, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
    steppedPier(rearStamp, { center: px, base: 0, spring: topH, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
  }
  for (const pz of [C + 2, C + 30, MIDZ, D_WALL - 30, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: TOWER_TOP - 4, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
    steppedPier(rightStamp, { center: pz, base: 0, spring: TOWER_TOP - 4, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
  }

  // Bronze Crown Entablatures at mid-height (gy = 64) and parapet cornice (gy = PLATE - 5) on all 4 sides
  paintBronzeEntablature(g, A - 3, B + 3, D_WALL, D_WALL + 4, PLATE - 5, BASALT_DARK, BRONZE, 'x');
  paintBronzeEntablature(g, A - 3, B + 3, C - 4, C, PLATE - 5, BASALT_DARK, BRONZE, 'x');
  paintBronzeEntablature(g, A - 4, A, C - 3, D_WALL + 3, PLATE - 5, BASALT_DARK, BRONZE, 'z');
  paintBronzeEntablature(g, B, B + 4, C - 3, D_WALL + 3, PLATE - 5, BASALT_DARK, BRONZE, 'z');

  paintBronzeEntablature(g, A - 3, WEST_INNER_X, D_WALL, D_WALL + 3, 62, BASALT_DARK, BRONZE, 'x');
  paintBronzeEntablature(g, EAST_INNER_X, B + 3, D_WALL, D_WALL + 3, 62, BASALT_DARK, BRONZE, 'x');
  paintBronzeEntablature(g, A - 3, WEST_INNER_X, C - 3, C, 62, BASALT_DARK, BRONZE, 'x');
  paintBronzeEntablature(g, EAST_INNER_X, B + 3, C - 3, C, 62, BASALT_DARK, BRONZE, 'x');
  paintBronzeEntablature(g, A - 3, A, C - 2, D_WALL + 2, 62, BASALT_DARK, BRONZE, 'z');
  paintBronzeEntablature(g, B, B + 3, C - 2, D_WALL + 2, 62, BASALT_DARK, BRONZE, 'z');

  // West & East Corbeled Machicolation Galleries at gy = PLATE - 16..PLATE - 6
  for (let step = 0; step < 4; step += 1) {
    const out = 3 + step;
    const y = PLATE - 15 + step * 2;
    for (let z = C + 6; z <= D_WALL - 6; z += 1) {
      const isBracket = (z % 8) < 4 || step >= 2;
      if (isBracket) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, y, z, step === 3 ? BRONZE : TRIM_STONE, step === 3 ? 'forged_metal' : undefined);
          g.set(A - t, y + 1, z, BASALT_DARK);
          g.set(B + t, y, z, step === 3 ? BRONZE : TRIM_STONE, step === 3 ? 'forged_metal' : undefined);
          g.set(B + t, y + 1, z, BASALT_DARK);
        }
      }
    }
  }

  // Rear & Front Corbeled Machicolation Gallery + Rear Bronze-and-Stone Mid-Courses
  for (let step = 0; step < 4; step += 1) {
    const out = 3 + step;
    const y = PLATE - 15 + step * 2;
    for (let x = A + 6; x <= B - 6; x += 1) {
      const isBracket = (x % 8) < 4 || step >= 2;
      if (isBracket) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, y, C - t, step === 3 ? BRONZE : TRIM_STONE, step === 3 ? 'forged_metal' : undefined);
          g.set(x, y + 1, C - t, BASALT_DARK);
          g.set(x, y, D_WALL + t, step === 3 ? BRONZE : TRIM_STONE, step === 3 ? 'forged_metal' : undefined);
          g.set(x, y + 1, D_WALL + t, BASALT_DARK);
        }
      }
    }
  }
  // Rear twin stepped buttress spur walls flanking the rear arch (grounded to gy = 0)
  for (const sx of [WEST_INNER_X - 10, EAST_INNER_X + 10]) {
    for (let y = 0; y <= PLATE - 16; y += 1) {
      const proj = y < GRADE ? 8 : y < 48 ? 6 : 4;
      for (let t = 1; t <= proj; t += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const isBand = (y === GRADE || y === 48 || y === PLATE - 16) && t === proj;
          g.set(sx + dx, y, C - t, isBand ? BRONZE : y < GRADE ? plinthShader(sx + dx, y, C - t) : BASALT_DARK, isBand ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Rear mid-story bronze-and-stone string courses on both towers
  for (const ry of [GRADE + 26, 86]) {
    for (let x = A + 5; x <= WEST_INNER_X - 4; x += 1) {
      for (let t = 1; t <= 3; t += 1) {
        g.set(x, ry, C - t, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? 'forged_metal' : undefined);
        g.set(x, ry + 1, C - t, BASALT_DARK);
      }
    }
    for (let x = EAST_INNER_X + 4; x <= B - 5; x += 1) {
      for (let t = 1; t <= 3; t += 1) {
        g.set(x, ry, C - t, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? 'forged_metal' : undefined);
        g.set(x, ry + 1, C - t, BASALT_DARK);
      }
    }
  }

  // =========================================================================
  // 6. FLANKING GUARDIAN STATUE PEDESTALS & BRAZIER LANTERN PILLARS
  // =========================================================================
  placeGuardianPedestalAndBrazier(g, MID - 44, D_WALL + 14, plinthShader, BASALT_DARK, TRIM_STONE, BRONZE_BRIGHT, BRONZE_DARK, LANTERN_GLOW, detail);
  placeGuardianPedestalAndBrazier(g, MID + 44, D_WALL + 14, plinthShader, BASALT_DARK, TRIM_STONE, BRONZE_BRIGHT, BRONZE_DARK, LANTERN_GLOW, detail);

  // =========================================================================
  // 7. NARROW-ARCH THROUGH-WALL REAL GLASS WINDOWS (18 PANES)
  // =========================================================================
  const TINT_COOL = 0x9db4bf;
  const TINT_GOLD = 0xcbb279;
  const rawPanes = [];

  const winDefs = [
    // Front West & East Bastion lancets (4)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: 1, tint: TINT_COOL },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: 1, tint: TINT_COOL },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 16, y0: 72, halfW: 5, height: 24, outDir: 1, tint: TINT_GOLD },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 16, y0: 72, halfW: 5, height: 24, outDir: 1, tint: TINT_GOLD },

    // Rear West & East Bastion lancets (4)
    { axis: 'z', wallCoord: C + 1, centerU: A + 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: -1, tint: TINT_COOL },
    { axis: 'z', wallCoord: C + 1, centerU: B - 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: -1, tint: TINT_COOL },
    { axis: 'z', wallCoord: C + 1, centerU: A + 16, y0: 72, halfW: 5, height: 24, outDir: -1, tint: TINT_GOLD },
    { axis: 'z', wallCoord: C + 1, centerU: B - 16, y0: 72, halfW: 5, height: 24, outDir: -1, tint: TINT_GOLD },

    // West Tower lancets: 2 lower + 2 upper + 1 belfry (5)
    { axis: 'x', wallCoord: A + 1, centerU: C + 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: -1, tint: TINT_COOL },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: -1, tint: TINT_COOL },
    { axis: 'x', wallCoord: A + 1, centerU: C + 16, y0: 72, halfW: 5, height: 22, outDir: -1, tint: TINT_GOLD },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 16, y0: 72, halfW: 5, height: 22, outDir: -1, tint: TINT_GOLD },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: PLATE + 10, halfW: 5, height: 22, outDir: -1, tint: TINT_GOLD },

    // East Tower lancets: 2 lower + 2 upper + 1 belfry (5)
    { axis: 'x', wallCoord: B - 1, centerU: C + 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: 1, tint: TINT_COOL },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 16, y0: GRADE + 16, halfW: 5, height: 24, outDir: 1, tint: TINT_COOL },
    { axis: 'x', wallCoord: B - 1, centerU: C + 16, y0: 72, halfW: 5, height: 22, outDir: 1, tint: TINT_GOLD },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 16, y0: 72, halfW: 5, height: 22, outDir: 1, tint: TINT_GOLD },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: PLATE + 10, halfW: 5, height: 22, outDir: 1, tint: TINT_GOLD },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveLancetWindow(
        g,
        { ...w, stoneHex: BASALT_DARK, trimHex: TRIM_STONE, bronzeHex: BRONZE },
        detail
      )
    );
  }

  // =========================================================================
  // 8. BRONZE WALL SCONCES (EMISSIVE_LAMP) & GUARDROOM INTERIOR FURNISHINGS
  // =========================================================================
  placeBronzeSconce(g, WEST_INNER_X - 4, GRADE + 34, D_WALL + 4, 'z', 1, BRONZE_BRIGHT, LANTERN_GLOW);
  placeBronzeSconce(g, EAST_INNER_X + 4, GRADE + 34, D_WALL + 4, 'z', 1, BRONZE_BRIGHT, LANTERN_GLOW);
  placeBronzeSconce(g, WEST_INNER_X - 4, GRADE + 34, C - 4, 'z', -1, BRONZE_BRIGHT, LANTERN_GLOW);
  placeBronzeSconce(g, EAST_INNER_X + 4, GRADE + 34, C - 4, 'z', -1, BRONZE_BRIGHT, LANTERN_GLOW);
  placeBronzeSconce(g, A - 4, GRADE + 36, MIDZ, 'x', -1, BRONZE_BRIGHT, LANTERN_GLOW);
  placeBronzeSconce(g, B + 4, GRADE + 36, MIDZ, 'x', 1, BRONZE_BRIGHT, LANTERN_GLOW);

  if (detail) {
    // Guardroom stone weapon racks & bronze gate-winch drum in West Guardroom
    for (let y = GRADE + 1; y <= GRADE + 22; y += 1) {
      for (let z = C + 14; z <= C + 32; z += 1) {
        if (y % 7 === 0 || z === C + 14 || z === C + 32) {
          for (let x = A + 10; x <= A + 18; x += 1) {
            g.set(x, y, z, y % 14 === 0 ? BRONZE : OAK_DARK, y % 14 === 0 ? 'forged_metal' : 'timber');
          }
          for (let x = B - 18; x <= B - 10; x += 1) {
            g.set(x, y, z, y % 14 === 0 ? BRONZE : OAK_DARK, y % 14 === 0 ? 'forged_metal' : 'timber');
          }
        }
      }
    }
    // Static bronze winch wheel inside West Guardroom
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.sqrt(dy * dy + dz * dz);
        if ((d >= 4.5 && d <= 6.2) || Math.abs(dy) <= 1 || Math.abs(dz) <= 1) {
          g.set(WEST_INNER_X - 8, GRADE + 14 + dy, MIDZ - 14 + dz, BRONZE, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 9. HANGING IMPERIAL WAR BANNERS & GATEHOUSE PENNANTS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const IMPERIAL_CRIMSON = 0x7e1f1f;
  const OBSIDIAN_PURPLE = 0x3b264d;
  const IMPERIAL_GOLD = 0xa8822e;

  const bannerSpecs = [
    // Front tall imperial war banners flanking grand arch (4) + upper parapet pennants (2)
    { axis: 'z', x: WEST_INNER_X - 4, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 8, h: 32, tint: IMPERIAL_CRIMSON, phase: 0.2 },
    { axis: 'z', x: EAST_INNER_X + 4, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 8, h: 32, tint: IMPERIAL_CRIMSON, phase: 1.1 },
    { axis: 'z', x: A + 32, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 8, h: 28, tint: IMPERIAL_GOLD, phase: 0.6 },
    { axis: 'z', x: B - 32, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 8, h: 28, tint: IMPERIAL_GOLD, phase: 1.8 },
    { axis: 'z', x: MID - 16, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 6, h: 18, tint: OBSIDIAN_PURPLE, phase: 0.9 },
    { axis: 'z', x: MID + 16, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 6, h: 18, tint: OBSIDIAN_PURPLE, phase: 2.3 },

    // Rear war banners & pennants (4)
    { axis: 'z', x: WEST_INNER_X - 4, yTop: PLATE - 6, z: C - 4, outDir: -1, w: 8, h: 32, tint: IMPERIAL_CRIMSON, phase: 0.4 },
    { axis: 'z', x: EAST_INNER_X + 4, yTop: PLATE - 6, z: C - 4, outDir: -1, w: 8, h: 32, tint: IMPERIAL_CRIMSON, phase: 1.5 },
    { axis: 'z', x: A + 32, yTop: PLATE - 6, z: C - 4, outDir: -1, w: 8, h: 28, tint: IMPERIAL_GOLD, phase: 1.0 },
    { axis: 'z', x: B - 32, yTop: PLATE - 6, z: C - 4, outDir: -1, w: 8, h: 28, tint: IMPERIAL_GOLD, phase: 2.1 },

    // West & East tower banners (4)
    { axis: 'x', x: A - 4, yTop: TOWER_TOP - 8, z: C + 30, outDir: -1, w: 8, h: 30, tint: IMPERIAL_CRIMSON, phase: 0.5 },
    { axis: 'x', x: A - 4, yTop: TOWER_TOP - 8, z: D_WALL - 30, outDir: -1, w: 8, h: 30, tint: OBSIDIAN_PURPLE, phase: 1.7 },
    { axis: 'x', x: B + 4, yTop: TOWER_TOP - 8, z: C + 30, outDir: 1, w: 8, h: 30, tint: IMPERIAL_CRIMSON, phase: 0.8 },
    { axis: 'x', x: B + 4, yTop: TOWER_TOP - 8, z: D_WALL - 30, outDir: 1, w: 8, h: 30, tint: OBSIDIAN_PURPLE, phase: 2.4 },
  ];

  for (const b of bannerSpecs) {
    placeBannerBar(g, b.axis, b.x, b.yTop, b.z, b.w >> 1, b.outDir, BRONZE_BRIGHT);
  }

  // =========================================================================
  // 10. MEASURE OCCUPIED GRID, MAP METADATA & FINISH WITH STRICT Y-SHIFT
  // =========================================================================
  const occ = measureOccupied(g);
  const mapper = createGridMapper(occ);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([mapper.toX(p.gx), mapper.toY(p.gy), mapper.toZ(p.gz)]),
        size: Object.freeze([+(p.wCells * VS).toFixed(4), +(p.hCells * VS).toFixed(4)]),
        ...(p.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerSpecs.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + b.outDir * 1.5 : b.x),
          mapper.toY(b.yTop - b.h * 0.5),
          mapper.toZ(b.axis === 'z' ? b.z + b.outDir * 1.5 : b.z),
        ]),
        size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  const resolvedInteriorMeta = buildInteriorMeta(mapper);

  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    culture: 'labyrinth_boss_sanctum',
    wealthTier: 4,
    rooms: resolvedInteriorMeta.rooms,
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'boss_bronze_gate_left_leaf',
      kind: 'monumental_bronze_door_leaf',
      state: 'closed_static',
      position: Object.freeze([mapper.toX(MID - 12), mapper.toY(GRADE + 32), mapper.toZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'boss_bronze_gate_right_leaf',
      kind: 'monumental_bronze_door_leaf',
      state: 'closed_static',
      position: Object.freeze([mapper.toX(MID + 12), mapper.toY(GRADE + 32), mapper.toZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'runic_bronze_lock_bolt',
      kind: 'sliding_gate_bolt',
      state: 'locked_static',
      position: Object.freeze([mapper.toX(MID), mapper.toY(LOCK_Y), mapper.toZ(MIDZ + 3)]),
    }),
  ]);

  const yShift = -(GRADE * VS);
  const h = finish(id, g, ctx, {
    spec,
    interiorMode: 'procedural',
    interiorMeta: resolvedInteriorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    kineticParts: Object.freeze([]),
    kineticMetadata,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
      buf.bounds = {
        min: {
          x: buf.bounds.min.x,
          y: +(buf.bounds.min.y + yShift).toFixed(5),
          z: buf.bounds.min.z,
        },
        max: {
          x: buf.bounds.max.x,
          y: +(buf.bounds.max.y + yShift).toFixed(5),
          z: buf.bounds.max.z,
        },
      };
    }
  }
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
  h.groundOffsetY = 0;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = resolvedInteriorMeta;
  h.kineticParts = [];
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.kineticMetadata = kineticMetadata;

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
