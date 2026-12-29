/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/la37_cable_drawbridge_pier.js
 * Session 4 LA37 #8: `c8_dwb_mech_cable_drawbridge_pier` (索缆吊桥桥墩机关亭).
 * Authentic 1-story deepwell boss-arena cable-drawbridge pier gatehouse (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) featuring a grounded megalithic bridge-pier plinth, bridgehead wing-wall
 * buttresses and chain anchor stone bollards, twin forged-iron cable gantry pylons with overhead
 * pulley sheaves, diagonal forged-iron drawbridge chains and rear stay cables, suspended
 * counterweight stone drums (static voxels logged in `kineticMetadata`), a vaulted bridgehead
 * stone archway, 14 hanging pass war banners and bridgehead windbreak curtains (`clothParts >= 12`,
 * `pin: 'top'`), 20 arched iron-mullioned through-wall watch windows (`glassPanes >= 18`),
 * bronze signal beacon lanterns (`emissive_lamp`, zero fire/smoke/water voxels), and an interior
 * with winch gear tables and bridge-guard weapon racks.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_dwb_mech_cable_drawbridge_pier';

const VS = 1 / 16; // 0.0625m
const W = 240;
const H = 196;
const D = 180;

const A = 28;
const B = 212;
const C = 36;
const D_WALL = 124;
const MID = 120;
const MIDZ = 80;

const GRADE = 14;
const PLATE = 104; // Bridgehead pier parapet deck (5.625m above grade)
const GANTRY_TOP = 162; // Twin forged-iron cable gantry pylon crown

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
  shortName: 'cable_drawbridge_pier',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

// Per-voxel 0.0625m ashlar surface craft shader (semantic: ashlar)
function pierAshlar(lowHex, highHex) {
  const lowPaint = paint('ashlar', lowHex);
  const midPaint = paint('ashlar', shadeColorHex(highHex, 0.92));
  const highPaint = paint('ashlar', highHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    const fn = (row & 1) ? (col ? highPaint : midPaint) : (col ? midPaint : lowPaint);
    return fn(x, y, z);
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
  const clearH = +((PLATE - GRADE - 10) * VS).toFixed(4);
  const zMin = mapper.toZ(C + 6);
  const zMax = mapper.toZ(D_WALL - 6);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'bridgehead_vaulted_arch_passage',
        name: '桥头石拱通行门洞',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID - 24), y: f0Y, z: mapper.toZ(C) }),
          max: Object.freeze({ x: mapper.toX(MID + 24), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL) }),
        }),
        features: Object.freeze([
          'stepped_stone_bridgehead_arch',
          'iron_bound_drawbridge_threshold_deck',
          'diagonal_forged_iron_suspension_chains',
        ]),
      }),
      Object.freeze({
        id: 'west_winch_gear_chamber',
        name: '西侧收放绞盘与机关齿轮室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f0Y, z: zMin }),
          max: Object.freeze({ x: mapper.toX(MID - 28), y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'forged_iron_winch_gear_table',
          'vertical_pulley_drive_shaft',
          'bridge_guard_weapon_rack',
        ]),
      }),
      Object.freeze({
        id: 'east_counterweight_watch_chamber',
        name: '东侧配重监控与守桥值守室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID + 28), y: f0Y, z: zMin }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'counterweight_brake_console',
          'bridge_guard_weapon_and_shield_rack',
          'arched_iron_watch_windows',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_drawbridge_arch_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(44 * VS).toFixed(4),
        heightM: +(60 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_drawbridge_arch_portal',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(44 * VS).toFixed(4),
        heightM: +(60 * VS).toFixed(4),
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

// Helper: draw a heavy forged-iron suspension chain line between two 3D grid points.
function drawIronChain(g, x0, y0, z0, x1, y1, z1, ironHex, bronzeHex) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  for (let i = 0; i <= steps; i += 1) {
    const t = steps === 0 ? 0 : i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    const isLink = (i % 4) === 0;
    for (let dx = -1; dx <= 1; dx += 1) {
      g.set(x + dx, y, z, evalColor(isLink ? bronzeHex : ironHex, x + dx, y, z), 'forged_metal');
      g.set(x, y + dx, z, evalColor(isLink ? bronzeHex : ironHex, x, y + dx, z), 'forged_metal');
    }
  }
}

// Helper: arched iron-mullioned through-wall watch window returning glassPane descriptor.
function carveIronWatchWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, ironHex, tint } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - (y1 - halfW));
    const hw = dy === 0 ? halfW : Math.max(1, Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy))));
    for (let u = centerU - hw; u <= centerU + hw; u += 1) {
      for (let t = -4; t <= 4; t += 1) {
        if (axis === 'z') g.clear(u, y, wallCoord + t);
        else g.clear(wallCoord + t, y, u);
      }
    }
  }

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
        if (axis === 'z') g.set(u, y, c, evalColor(hex, u, y, c), 'ashlar');
        else g.set(c, y, u, evalColor(hex, c, y, u), 'ashlar');
      }
    }
  }

  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - (y1 - halfW));
    const hw = dy === 0 ? halfW : Math.max(1, Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy))));
    for (let u = centerU - hw; u <= centerU + hw; u += 1) {
      const onRim = y === y0 || Math.abs(u - centerU) === hw || y === y1;
      const onBar = u === centerU || (detail && y === midY);
      if (onRim || onBar) {
        const c = wallCoord + outDir;
        if (axis === 'z') g.set(u, y, c, evalColor(ironHex, u, y, c), 'forged_metal');
        else g.set(c, y, u, evalColor(ironHex, c, y, u), 'forged_metal');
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

// Helper: bronze signal beacon lantern (emissive_lamp, zero fire/smoke voxels).
function placeSignalBeacon(g, x, y, z, bronzeHex, glowHex) {
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      g.set(x + dx, y, z + dz, evalColor(bronzeHex, x + dx, y, z + dz), 'forged_metal');
      if (Math.abs(dx) === 3 || Math.abs(dz) === 3) {
        g.set(x + dx, y + 1, z + dz, evalColor(bronzeHex, x + dx, y + 1, z + dz), 'forged_metal');
        g.set(x + dx, y + 6, z + dz, evalColor(bronzeHex, x + dx, y + 6, z + dz), 'forged_metal');
      }
      if (Math.abs(dx) === 3 && Math.abs(dz) === 3) {
        for (let dy = 2; dy <= 5; dy += 1) g.set(x + dx, y + dy, z + dz, evalColor(bronzeHex, x + dx, y + dy, z + dz), 'forged_metal');
      }
    }
  }
  for (let dy = 2; dy <= 5; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.set(x + dx, y + dy, z + dz, glowHex, 'emissive_lamp');
      }
    }
  }
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      g.set(x + dx, y + 7, z + dz, evalColor(bronzeHex, x + dx, y + 7, z + dz), 'forged_metal');
    }
  }
}

// Helper: iron horizontal banner rod.
function placeBannerRod(g, axis, x, yTop, z, halfW, outDir, ironHex) {
  for (let d = -halfW - 1; d <= halfW + 1; d += 1) {
    if (axis === 'z') {
      g.set(x + d, yTop, z + outDir, evalColor(ironHex, x + d, yTop, z + outDir), 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x + d, yTop, z, evalColor(ironHex, x + d, yTop, z), 'forged_metal');
    } else {
      g.set(x + outDir, yTop, z + d, evalColor(ironHex, x + outDir, yTop, z + d), 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x, yTop, z + d, evalColor(ironHex, x, yTop, z + d), 'forged_metal');
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Megalithic bridge pier basalt, forged iron & signal bronze palette
  const BASALT_DEEP = 0x24282e; // semantic: stone
  const BASALT_DARK = 0x353b44; // semantic: ashlar
  const STONE_MID = 0x4d5460; // semantic: ashlar
  const STONE_LIGHT = 0x676f7d; // semantic: ashlar
  const IRON_DARK = 0x2f343c; // semantic: forged_metal
  const IRON_LIGHT = 0x4a515c; // semantic: forged_metal
  const BRONZE = 0x9c743d; // semantic: brass
  const TIMBER_DECK = 0x5c422c; // semantic: timber
  const SIGNAL_GLOW = 0xffa834; // semantic: emissive_rune

  const basaltDeepP = paint('ashlar', BASALT_DEEP); // semantic: stone
  const basaltDarkP = paint('ashlar', BASALT_DARK); // semantic: ashlar
  const stoneLightP = paint('ashlar', STONE_LIGHT); // semantic: ashlar
  const floorTileAP = paint('ashlar', 0x3b414b); // semantic: ashlar
  const floorTileBP = paint('ashlar', 0x31363f); // semantic: ashlar
  const ironDarkP = paint('metal', IRON_DARK); // semantic: forged_metal
  const ironLightP = paint('metal', IRON_LIGHT); // semantic: forged_metal
  const bronzeP = paint('metal', BRONZE); // semantic: brass
  const timberDeckP = paint('timber', TIMBER_DECK); // semantic: timber

  const plinthShader = pierAshlar(BASALT_DEEP, BASALT_DARK); // semantic: ashlar
  const wallShader = pierAshlar(STONE_MID, STONE_LIGHT); // semantic: ashlar

  const MAT_MAP = new Map([
    [basaltDeepP, 'stone'],
    [basaltDarkP, 'ashlar'],
    [stoneLightP, 'ashlar'],
    [floorTileAP, 'ashlar'],
    [floorTileBP, 'ashlar'],
    [ironDarkP, 'forged_metal'],
    [ironLightP, 'forged_metal'],
    [bronzeP, 'brass'],
    [timberDeckP, 'timber'],
    [plinthShader, 'ashlar'],
    [wallShader, 'ashlar'],
    [BASALT_DEEP, 'stone'],
    [BASALT_DARK, 'ashlar'],
    [STONE_MID, 'ashlar'],
    [STONE_LIGHT, 'ashlar'],
    [IRON_DARK, 'forged_metal'],
    [IRON_LIGHT, 'forged_metal'],
    [BRONZE, 'brass'],
    [TIMBER_DECK, 'timber'],
    [SIGNAL_GLOW, 'emissive_rune'],
  ]);
  const resolveMat = (v, m) => (m !== undefined ? m : MAT_MAP.get(v) || 'ashlar');
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, v, m) => _origSet(x, y, z, v, resolveMat(v, m));
  g.box = (x0, y0, z0, x1, y1, z1, v, m) => _origBox(x0, y0, z0, x1, y1, z1, v, resolveMat(v, m));

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUNDED MEGALITHIC BRIDGE-PIER PLINTH, WING-WALLS & CHAIN ANCHORS (gy = 0..GRADE)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 6 : y < 10 ? 4 : 2;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        const isRim = y === GRADE - 1 && (x === A - pad || x === B + pad || z === C - pad || z === D_WALL + pad);
        g.set(x, y, z, isRim ? ironDarkP(x, y, z) : plinthShader(x, y, z), isRim ? 'forged_metal' : undefined);
      }
    }
  }
  // Bridgehead stone causeway & iron-bound drawbridge apron extending forward to z = D_WALL + 24 & rear to C - 16
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = C - 16; z <= D_WALL + 24; z += 1) {
      for (let x = MID - 28; x <= MID + 28; x += 1) {
        const isApron = z > D_WALL + 2 && Math.abs(x - MID) <= 22 && y >= GRADE - 2;
        const isIronStrap = isApron && ((z % 6 === 0) || Math.abs(x - MID) === 22);
        const hex = isIronStrap ? ironDarkP(x, y, z) : isApron ? timberDeckP(x, y, z) : plinthShader(x, y, z);
        g.set(x, y, z, hex, isIronStrap ? 'forged_metal' : undefined);
      }
    }
  }
  // Grounded Chain Anchor Stone Bollards (front at z = D_WALL + 22, rear at z = C - 14)
  for (const ax of [MID - 32, MID + 32]) {
    for (const az of [D_WALL + 22, C - 14]) {
      for (let y = 0; y <= GRADE + 10; y += 1) {
        const hw = y < GRADE ? 6 : 5;
        for (let dz = -hw; dz <= hw; dz += 1) {
          for (let dx = -hw; dx <= hw; dx += 1) {
            const isCap = y >= GRADE + 8;
            g.set(ax + dx, y, az + dz, isCap ? bronzeP(ax + dx, y, az + dz) : plinthShader(ax + dx, y, az + dz), isCap ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }

  // =========================================================================
  // 2. BRIDGEHEAD PIER FORTIFICATION SHELL (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 5;
  const WEST_PASS_X = MID - 24; // 96
  const EAST_PASS_X = MID + 24; // 144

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
    // Inner walls separating the central arch passage from West & East winch/watch chambers
    for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
      for (let t = 0; t < 4; t += 1) {
        g.set(WEST_PASS_X - t, y, z, wallShader(WEST_PASS_X - t, y, z));
        g.set(EAST_PASS_X + t, y, z, wallShader(EAST_PASS_X + t, y, z));
      }
    }
  }
  // Interior Floor & Roof Parapet Deck
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const tile = (((x >> 3) + (z >> 3)) & 1) ? floorTileAP(x, GRADE, z) : floorTileBP(x, GRADE, z);
      g.set(x, GRADE, z, tile);
      for (let y = PLATE - 3; y <= PLATE; y += 1) {
        g.set(x, y, z, y === PLATE ? stoneLightP(x, y, z) : basaltDarkP(x, y, z));
      }
    }
  }

  // =========================================================================
  // 3. CENTRAL VAULTED BRIDGEHEAD STONE ARCHWAY & INNER CHAMBER DOORS
  // =========================================================================
  const ARCH_SPRING = GRADE + 38; // 52
  const ARCH_R = 22; // Crown at 74
  for (let y = GRADE + 1; y <= ARCH_SPRING + ARCH_R; y += 1) {
    const dy = Math.max(0, y - ARCH_SPRING);
    const hs = dy === 0 ? ARCH_R : Math.max(0, Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = C - 4; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, { center: MID, spring: ARCH_SPRING, radius: ARCH_R, thickness: 5, depth: 6, stone: stoneLightP, joint: basaltDeepP, key: bronzeP });
  archRing(rearStamp, { center: MID, spring: ARCH_SPRING, radius: ARCH_R, thickness: 5, depth: 6, stone: stoneLightP, joint: basaltDeepP, key: bronzeP });

  // Inner doorways from central arch passage into West & East chambers
  for (const gx of [WEST_PASS_X, EAST_PASS_X]) {
    for (let y = GRADE + 1; y <= GRADE + 30; y += 1) {
      for (let z = MIDZ - 8; z <= MIDZ + 8; z += 1) {
        for (let t = -4; t <= 4; t += 1) {
          g.clear(gx + t, y, z);
        }
      }
    }
  }

  // =========================================================================
  // 4. FOUR-FACE STEPPED PIERS, CORBEL MACHICOLATIONS, IRON BELTS & CRENELLATIONS
  // =========================================================================
  for (const px of [A, A + 34, WEST_PASS_X - 4, EAST_PASS_X + 4, B - 34, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: basaltDarkP, trim: stoneLightP });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: basaltDarkP, trim: stoneLightP });
  }
  for (const pz of [C + 2, C + 30, MIDZ, D_WALL - 30, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: basaltDarkP, trim: stoneLightP });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: basaltDarkP, trim: stoneLightP });
  }

  // Corbeled Stone & Bronze Machicolation Cornice wrapping ALL 4 faces at gy = PLATE - 15..PLATE - 5
  for (let step = 0; step < 4; step += 1) {
    const out = 3 + step;
    const y = PLATE - 15 + step * 2;
    for (let x = A + 5; x <= B - 5; x += 1) {
      if ((x % 8) < 4 || step >= 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, y, D_WALL + t, step === 3 ? bronzeP(x, y, D_WALL + t) : stoneLightP(x, y, D_WALL + t), step === 3 ? 'forged_metal' : undefined);
          g.set(x, y + 1, D_WALL + t, basaltDarkP(x, y + 1, D_WALL + t));
          g.set(x, y, C - t, step === 3 ? bronzeP(x, y, C - t) : stoneLightP(x, y, C - t), step === 3 ? 'forged_metal' : undefined);
          g.set(x, y + 1, C - t, basaltDarkP(x, y + 1, C - t));
        }
      }
    }
    for (let z = C + 5; z <= D_WALL - 5; z += 1) {
      if ((z % 8) < 4 || step >= 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, y, z, step === 3 ? bronzeP(A - t, y, z) : stoneLightP(A - t, y, z), step === 3 ? 'forged_metal' : undefined);
          g.set(A - t, y + 1, z, basaltDarkP(A - t, y + 1, z));
          g.set(B + t, y, z, step === 3 ? bronzeP(B + t, y, z) : stoneLightP(B + t, y, z), step === 3 ? 'forged_metal' : undefined);
          g.set(B + t, y + 1, z, basaltDarkP(B + t, y + 1, z));
        }
      }
    }
  }

  // Mid-height riveted iron-and-stone string course on all 4 facades (gy = 56..58)
  for (let x = A - 3; x <= B + 3; x += 1) {
    if (Math.abs(x - MID) <= ARCH_R + 4) continue;
    for (let t = 1; t <= 4; t += 1) {
      g.set(x, 56, D_WALL + t, t === 4 ? ironLightP(x, 56, D_WALL + t) : basaltDarkP(x, 56, D_WALL + t), t === 4 ? 'forged_metal' : undefined);
      g.set(x, 57, D_WALL + t, t === 4 ? bronzeP(x, 57, D_WALL + t) : stoneLightP(x, 57, D_WALL + t), t === 4 ? 'forged_metal' : undefined);
      g.set(x, 56, C - t, t === 4 ? ironLightP(x, 56, C - t) : basaltDarkP(x, 56, C - t), t === 4 ? 'forged_metal' : undefined);
      g.set(x, 57, C - t, t === 4 ? bronzeP(x, 57, C - t) : stoneLightP(x, 57, C - t), t === 4 ? 'forged_metal' : undefined);
    }
  }
  for (let z = C - 3; z <= D_WALL + 3; z += 1) {
    for (let t = 1; t <= 4; t += 1) {
      g.set(A - t, 56, z, t === 4 ? ironLightP(A - t, 56, z) : basaltDarkP(A - t, 56, z), t === 4 ? 'forged_metal' : undefined);
      g.set(A - t, 57, z, t === 4 ? bronzeP(A - t, 57, z) : stoneLightP(A - t, 57, z), t === 4 ? 'forged_metal' : undefined);
      g.set(B + t, 56, z, t === 4 ? ironLightP(B + t, 56, z) : basaltDarkP(B + t, 56, z), t === 4 ? 'forged_metal' : undefined);
      g.set(B + t, 57, z, t === 4 ? bronzeP(B + t, 57, z) : stoneLightP(B + t, 57, z), t === 4 ? 'forged_metal' : undefined);
    }
  }

  // Parapet Crenellations along top deck (gy = PLATE+1..PLATE+12)
  for (let x = A - 1; x <= B + 1; x += 1) {
    const merlon = ((x - A) % 10) < 6;
    const topY = merlon ? PLATE + 12 : PLATE + 6;
    for (let y = PLATE + 1; y <= topY; y += 1) {
      const cap = y === topY;
      g.set(x, y, D_WALL + 1, cap ? bronzeP(x, y, D_WALL + 1) : stoneLightP(x, y, D_WALL + 1), cap ? 'forged_metal' : undefined);
      g.set(x, y, D_WALL, wallShader(x, y, D_WALL));
      g.set(x, y, C - 1, cap ? bronzeP(x, y, C - 1) : stoneLightP(x, y, C - 1), cap ? 'forged_metal' : undefined);
      g.set(x, y, C, wallShader(x, y, C));
    }
  }
  for (let z = C - 1; z <= D_WALL + 1; z += 1) {
    const merlon = ((z - C) % 10) < 6;
    const topY = merlon ? PLATE + 12 : PLATE + 6;
    for (let y = PLATE + 1; y <= topY; y += 1) {
      const cap = y === topY;
      g.set(A - 1, y, z, cap ? bronzeP(A - 1, y, z) : stoneLightP(A - 1, y, z), cap ? 'forged_metal' : undefined);
      g.set(A, y, z, wallShader(A, y, z));
      g.set(B + 1, y, z, cap ? bronzeP(B + 1, y, z) : stoneLightP(B + 1, y, z), cap ? 'forged_metal' : undefined);
      g.set(B, y, z, wallShader(B, y, z));
    }
  }

  // =========================================================================
  // 5. TWIN FORGED-IRON CABLE GANTRY PYLONS, SHEAVES, CHAINS & COUNTERWEIGHT DRUMS
  // =========================================================================
  const PYLON_L = MID - 32; // 88
  const PYLON_R = MID + 32; // 152

  for (const px of [PYLON_L, PYLON_R]) {
    // Stone-and-iron gantry tower rising from PLATE to GANTRY_TOP
    for (let y = PLATE + 1; y <= GANTRY_TOP; y += 1) {
      const hw = y < PLATE + 18 ? 7 : 5;
      for (let dz = -hw; dz <= hw; dz += 1) {
        for (let dx = -hw; dx <= hw; dx += 1) {
          const isCornerIron = Math.abs(dx) >= hw - 1 && Math.abs(dz) >= hw - 1;
          const isBrace = (y % 12 === 0) && (Math.abs(dx) === hw || Math.abs(dz) === hw);
          const isCore = y < PLATE + 18 && Math.abs(dx) < hw && Math.abs(dz) < hw;
          if (isCornerIron || isBrace || isCore) {
            g.set(px + dx, y, MIDZ + dz, (isCornerIron || isBrace) ? ironDarkP(px + dx, y, MIDZ + dz) : basaltDarkP(px + dx, y, MIDZ + dz), (isCornerIron || isBrace) ? 'forged_metal' : undefined);
          }
        }
      }
    }
    // Giant Bronze Cable Pulley Sheave at top of each pylon (y = GANTRY_TOP - 8, z = MIDZ)
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const d = Math.sqrt(dy * dy + dz * dz);
        if ((d >= 5 && d <= 7.2) || Math.abs(dy) <= 1 || Math.abs(dz) <= 1) {
          g.set(px, GANTRY_TOP - 8 + dy, MIDZ + dz, bronzeP(px, GANTRY_TOP - 8 + dy, MIDZ + dz), 'forged_metal');
        }
      }
    }
    // Crown Bronze Signal Beacon Lantern atop each gantry pylon
    placeSignalBeacon(g, px, GANTRY_TOP + 1, MIDZ, bronzeP, SIGNAL_GLOW);

    // Diagonal Forged-Iron Drawbridge Suspension Chain (forward to front bollard) & Rear Stay Cable
    drawIronChain(g, px, GANTRY_TOP - 8, MIDZ + 7, px, GRADE + 10, D_WALL + 22, ironDarkP, bronzeP);
    drawIronChain(g, px, GANTRY_TOP - 8, MIDZ - 7, px, GRADE + 10, C - 14, ironDarkP, bronzeP);
  }

  // Overhead Forged-Iron Gantry Crossbeam connecting the twin pylons (gy = GANTRY_TOP - 12..GANTRY_TOP - 4)
  for (let x = PYLON_L; x <= PYLON_R; x += 1) {
    for (let y = GANTRY_TOP - 12; y <= GANTRY_TOP - 4; y += 1) {
      const isChord = y <= GANTRY_TOP - 10 || y >= GANTRY_TOP - 6;
      const isWeb = ((x - PYLON_L) % 8) < 2;
      if (isChord || isWeb) {
        for (let dz = -3; dz <= 3; dz += 1) {
          if (Math.abs(dz) >= 2 || isChord) {
            g.set(x, y, MIDZ + dz, isChord ? ironDarkP(x, y, MIDZ + dz) : bronzeP(x, y, MIDZ + dz), 'forged_metal');
          }
        }
      }
    }
  }

  // Twin Static Counterweight Stone Drums cradled on outer flanks of gantry pylons (gy = PLATE+14..PLATE+36)
  for (const cx of [PYLON_L - 18, PYLON_R + 18]) {
    // Iron guide frame rising from roof deck
    for (let y = PLATE + 1; y <= PLATE + 44; y += 1) {
      for (const dx of [-7, 7]) {
        for (const dz of [-7, 7]) {
          g.set(cx + dx, y, MIDZ + dz, ironDarkP(cx + dx, y, MIDZ + dz), 'forged_metal');
        }
      }
    }
    // Cylindrical banded counterweight stone drum
    for (let y = PLATE + 14; y <= PLATE + 34; y += 1) {
      const isBand = y === PLATE + 15 || y === PLATE + 24 || y === PLATE + 33;
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          if (dx * dx + dz * dz <= 28) {
            g.set(cx + dx, y, MIDZ + dz, isBand ? bronzeP(cx + dx, y, MIDZ + dz) : basaltDarkP(cx + dx, y, MIDZ + dz), isBand ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }

  // =========================================================================
  // 6. ARCHED IRON-MULLIONED THROUGH-WALL WATCH WINDOWS (20 PANES)
  // =========================================================================
  const TINT_STEEL = 0x99b3bd;
  const TINT_AMBER = 0xc9ac74;
  const rawPanes = [];

  const winDefs = [
    // Front West & East wings (4) + upper bridgehead clerestory watch slits (2)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 17, y0: GRADE + 16, halfW: 5, height: 22, outDir: 1, tint: TINT_STEEL },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 17, y0: GRADE + 16, halfW: 5, height: 22, outDir: 1, tint: TINT_STEEL },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 17, y0: 66, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 17, y0: 66, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 50, y0: 66, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 50, y0: 66, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },

    // Rear West & East wings (4) + upper bridgehead clerestory watch slits (2)
    { axis: 'z', wallCoord: C + 1, centerU: A + 17, y0: GRADE + 16, halfW: 5, height: 22, outDir: -1, tint: TINT_STEEL },
    { axis: 'z', wallCoord: C + 1, centerU: B - 17, y0: GRADE + 16, halfW: 5, height: 22, outDir: -1, tint: TINT_STEEL },
    { axis: 'z', wallCoord: C + 1, centerU: A + 17, y0: 66, halfW: 5, height: 18, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 17, y0: 66, halfW: 5, height: 18, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: A + 50, y0: 66, halfW: 5, height: 18, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 50, y0: 66, halfW: 5, height: 18, outDir: -1, tint: TINT_AMBER },

    // West pier watch windows (4)
    { axis: 'x', wallCoord: A + 1, centerU: C + 16, y0: GRADE + 16, halfW: 5, height: 22, outDir: -1, tint: TINT_STEEL },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 16, y0: GRADE + 16, halfW: 5, height: 22, outDir: -1, tint: TINT_STEEL },
    { axis: 'x', wallCoord: A + 1, centerU: C + 16, y0: 66, halfW: 5, height: 18, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 16, y0: 66, halfW: 5, height: 18, outDir: -1, tint: TINT_AMBER },

    // East pier watch windows (4)
    { axis: 'x', wallCoord: B - 1, centerU: C + 16, y0: GRADE + 16, halfW: 5, height: 22, outDir: 1, tint: TINT_STEEL },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 16, y0: GRADE + 16, halfW: 5, height: 22, outDir: 1, tint: TINT_STEEL },
    { axis: 'x', wallCoord: B - 1, centerU: C + 16, y0: 66, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 16, y0: 66, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveIronWatchWindow(
        g,
        { ...w, stoneHex: basaltDarkP, trimHex: stoneLightP, ironHex: ironDarkP },
        detail
      )
    );
  }

  // =========================================================================
  // 7. BRIDGEHEAD SIGNAL BEACONS & INTERIOR WINCH GEAR TABLE / WEAPON RACKS
  // =========================================================================
  placeSignalBeacon(g, MID - 32, GRADE + 11, D_WALL + 22, bronzeP, SIGNAL_GLOW);
  placeSignalBeacon(g, MID + 32, GRADE + 11, D_WALL + 22, bronzeP, SIGNAL_GLOW);
  placeSignalBeacon(g, MID - 32, GRADE + 11, C - 14, bronzeP, SIGNAL_GLOW);
  placeSignalBeacon(g, MID + 32, GRADE + 11, C - 14, bronzeP, SIGNAL_GLOW);

  // West Chamber: Forged-Iron Winch Gear Table & Vertical Pulley Drive Shaft
  for (let y = GRADE + 1; y <= GRADE + 14; y += 1) {
    for (let z = MIDZ - 12; z <= MIDZ + 12; z += 1) {
      for (let x = A + 24; x <= A + 48; x += 1) {
        const isFrame = y >= GRADE + 12 || ((x === A + 24 || x === A + 48) && (z === MIDZ - 12 || z === MIDZ + 12));
        if (isFrame) g.set(x, y, z, ironDarkP(x, y, z), 'forged_metal');
      }
    }
  }
  for (let y = GRADE + 15; y <= PLATE - 4; y += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 2) {
          g.set(A + 36 + dx, y, MIDZ + dz, (y % 10 === 0) ? bronzeP(A + 36 + dx, y, MIDZ + dz) : ironLightP(A + 36 + dx, y, MIDZ + dz), 'forged_metal');
        }
      }
    }
  }
  if (detail) {
    // Meshed bronze gear wheel on top of winch table
    for (let dz = -8; dz <= 8; dz += 1) {
      for (let dx = -8; dx <= 8; dx += 1) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if ((d >= 5.5 && d <= 8.2) || Math.abs(dx) <= 1 || Math.abs(dz) <= 1) {
          g.set(A + 36 + dx, GRADE + 15, MIDZ + dz, bronzeP(A + 36 + dx, GRADE + 15, MIDZ + dz), 'forged_metal');
        }
      }
    }
    // Bridge-guard weapon & shield racks in East & West chambers
    for (const rx of [A + 12, B - 16]) {
      for (let y = GRADE + 1; y <= GRADE + 24; y += 1) {
        for (let z = C + 14; z <= C + 32; z += 1) {
          if (y % 8 === 0 || z === C + 14 || z === C + 32) {
            for (let dx = 0; dx <= 5; dx += 1) {
              g.set(rx + dx, y, z, y % 16 === 0 ? bronzeP(rx + dx, y, z) : timberDeckP(rx + dx, y, z), y % 16 === 0 ? 'forged_metal' : undefined);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // 8. HANGING PASS WAR BANNERS & BRIDGEHEAD WINDBREAK CURTAINS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const PASS_CRIMSON = 0x7d241f;
  const IRON_SLATE = 0x3b4454;
  const SIGNAL_OCHRE = 0xa67a2e;

  const clothSpecs = [
    // Front pass war banners flanking bridgehead arch & gantry pylons (6)
    { axis: 'z', x: WEST_PASS_X - 4, yTop: PLATE - 16, z: D_WALL + 4, outDir: 1, w: 8, h: 28, tint: PASS_CRIMSON, phase: 0.2 },
    { axis: 'z', x: EAST_PASS_X + 4, yTop: PLATE - 16, z: D_WALL + 4, outDir: 1, w: 8, h: 28, tint: PASS_CRIMSON, phase: 1.1 },
    { axis: 'z', x: A + 34, yTop: PLATE - 16, z: D_WALL + 4, outDir: 1, w: 6, h: 24, tint: SIGNAL_OCHRE, phase: 0.5 },
    { axis: 'z', x: B - 34, yTop: PLATE - 16, z: D_WALL + 4, outDir: 1, w: 6, h: 24, tint: SIGNAL_OCHRE, phase: 1.7 },
    { axis: 'z', x: PYLON_L, yTop: GANTRY_TOP - 14, z: MIDZ + 6, outDir: 1, w: 6, h: 24, tint: PASS_CRIMSON, phase: 0.8 },
    { axis: 'z', x: PYLON_R, yTop: GANTRY_TOP - 14, z: MIDZ + 6, outDir: 1, w: 6, h: 24, tint: PASS_CRIMSON, phase: 2.0 },
    // Rear pass war banners (4)
    { axis: 'z', x: WEST_PASS_X - 4, yTop: PLATE - 16, z: C - 4, outDir: -1, w: 8, h: 28, tint: PASS_CRIMSON, phase: 0.4 },
    { axis: 'z', x: EAST_PASS_X + 4, yTop: PLATE - 16, z: C - 4, outDir: -1, w: 8, h: 28, tint: PASS_CRIMSON, phase: 1.5 },
    { axis: 'z', x: A + 34, yTop: PLATE - 16, z: C - 4, outDir: -1, w: 6, h: 24, tint: SIGNAL_OCHRE, phase: 0.9 },
    { axis: 'z', x: B - 34, yTop: PLATE - 16, z: C - 4, outDir: -1, w: 6, h: 24, tint: SIGNAL_OCHRE, phase: 2.2 },
    // West & East bridgehead windbreak curtains (4)
    { axis: 'x', x: A - 4, yTop: PLATE - 16, z: C + 30, outDir: -1, w: 8, h: 26, tint: IRON_SLATE, phase: 0.3 },
    { axis: 'x', x: A - 4, yTop: PLATE - 16, z: D_WALL - 30, outDir: -1, w: 8, h: 26, tint: IRON_SLATE, phase: 1.4 },
    { axis: 'x', x: B + 4, yTop: PLATE - 16, z: C + 30, outDir: 1, w: 8, h: 26, tint: IRON_SLATE, phase: 0.7 },
    { axis: 'x', x: B + 4, yTop: PLATE - 16, z: D_WALL - 30, outDir: 1, w: 8, h: 26, tint: IRON_SLATE, phase: 2.1 },
  ];

  for (const c of clothSpecs) {
    placeBannerRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, ironLightP);
  }

  // =========================================================================
  // 9. MEASURE OCCUPIED GRID, MAP METADATA & FINISH WITH STRICT Y-SHIFT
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
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(c.axis === 'x' ? c.x + c.outDir * 1.5 : c.x),
          mapper.toY(c.yTop - c.h * 0.5),
          mapper.toZ(c.axis === 'z' ? c.z + c.outDir * 1.5 : c.z),
        ]),
        size: Object.freeze([+(c.w * VS).toFixed(4), +(c.h * VS).toFixed(4)]),
        ...(c.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: c.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: c.phase,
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
    culture: 'deepwell_boss_arena',
    wealthTier: 3,
    rooms: resolvedInteriorMeta.rooms,
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'west_counterweight_stone_drum',
      kind: 'counterweight_drum',
      state: 'suspended_static',
      position: Object.freeze([mapper.toX(PYLON_L - 18), mapper.toY(PLATE + 24), mapper.toZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'east_counterweight_stone_drum',
      kind: 'counterweight_drum',
      state: 'suspended_static',
      position: Object.freeze([mapper.toX(PYLON_R + 18), mapper.toY(PLATE + 24), mapper.toZ(MIDZ)]),
    }),
    Object.freeze({
      id: 'west_winch_gear_drive',
      kind: 'winch_gear_assembly',
      state: 'locked_static',
      position: Object.freeze([mapper.toX(A + 36), mapper.toY(GRADE + 15), mapper.toZ(MIDZ)]),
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
  h.kineticMetadata = kineticMetadata;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;

  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_drawbridge_pier_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_drawbridge_pier_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cable_drawbridge_winch_station',
      kind: 'station',
      domain: 'drawbridge_control',
      socket: 'sock_drawbridge_pier_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"drawbridge_pier_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":2.8,"floorY":0,"ceiling":5.625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"drawbridge_pier_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"drawbridge_pier_hall","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":2.8,"floorY":0,"ceiling":5.625},{"roomId":"drawbridge_pier_hall_alcove","floorId":0,"floorY":0,"ceiling":5.625,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.8}],"connectors":[{"id":"door_alt_drawbridge_pier_hall_alcove","kind":"doorway","from":"drawbridge_pier_hall","to":"drawbridge_pier_hall_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"drawbridge_pier_hall_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"drawbridge_pier_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
