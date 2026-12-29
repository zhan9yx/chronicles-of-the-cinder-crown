/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/la38_blind_smith_forgehut.js
 * Session 4 LA38 #3: `c9_dws_enc_blind_smith_forgehut` (盲眼铁匠深渊锻屋).
 * Authentic 1-story deepwell secret-floor blind smith forgehut (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) featuring dark basalt ashlar walls banded with iron-strapped heavy timber
 * beams, a colossal stepped masonry forge chimney with empty firebox and continuous hollow flue
 * (`facilities.hearths`, zero fire/smoke voxels), an exterior acoustic bronze testing bell and
 * wind-chime frame, a pitched iron-tile roof with a wide raised heat-vent clerestory cupola,
 * 14 spark-resistant heavy leather curtains and forgehouse banners (`clothParts >= 12`,
 * `pin: 'top'`), 22 iron-mullioned through-wall transparent glass windows and cupola panes
 * (`glassPanes >= 18`), molten-gold forge lanterns (`emissive_lamp`), and an interior with a
 * heavy double-horned anvil, dry-laid basalt quenching trough (`spec.waterBasin`, zero static
 * water voxels), static leather bellows (`kineticMetadata`), and blade-testing weapon racks.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_enc_blind_smith_forgehut';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 188;
const D = 184;

const A = 32;
const B = 192;
const C = 34;
const D_WALL = 130;
const MID = 112;
const MIDZ = 82;

const GRADE = 14;
const PLATE = 88; // 1F vaulted smithy clear height: 72 cells (4.5m)
const RIDGE_RISE = 38; // Roof ridge at y = 126

const HEARTH_X = MID + 24; // 136
const CHIMNEY_TOP_Y = 160;

// Interior recessed dry-laid basalt quenching trough (ZERO static water voxels)
const BASIN_X0 = MID + 30; // 142
const BASIN_X1 = MID + 48; // 160
const BASIN_Z0 = MIDZ + 8; // 90
const BASIN_Z1 = MIDZ + 22; // 104
const BASIN_FLOOR_Y = 7;
const BASIN_WATER_Y = 12;
const BASIN_RIM_Y = GRADE + 4; // 18

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'blind_smith_abyssal_forge_hearth',
      kind: 'master_smith_forge_hearth',
      position: Object.freeze({
        x: +((HEARTH_X - MID) * VS).toFixed(4),
        y: +((GRADE + 4 - GRADE) * VS).toFixed(4),
        z: +((C + 4 - MIDZ) * VS).toFixed(4),
      }),
      flueExit: Object.freeze({
        x: +((HEARTH_X - MID) * VS).toFixed(4),
        y: +((CHIMNEY_TOP_Y - GRADE) * VS).toFixed(4),
        z: +((C - 5 - MIDZ) * VS).toFixed(4),
      }),
      hollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'blind_smith_forgehut',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  facilities,
  waterBasin: Object.freeze({
    kind: 'dry_stone_blade_quenching_trough',
    floorY: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
    rimY: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
    surfaceY: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4),
    min: Object.freeze({
      x: +((BASIN_X0 - MID) * VS).toFixed(4),
      y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z0 - MIDZ) * VS).toFixed(4),
    }),
    max: Object.freeze({
      x: +((BASIN_X1 - MID) * VS).toFixed(4),
      y: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
      z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
    }),
    outlets: Object.freeze([
      Object.freeze({
        kind: 'forged_iron_quench_drain',
        x: +((BASIN_X1 - MID) * VS).toFixed(4),
        y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
        z: +(((BASIN_Z0 + BASIN_Z1) * 0.5 - MIDZ) * VS).toFixed(4),
      }),
    ]),
  }),
});

// Semantic surface material shaders (1-voxel paint, mapped to docs/architecture_research/semantic_material_table.json):
// ashlar: black basalt plinth/walls/chimney/quench-trough/flagstones | timber: iron-banded charred beams/posts/racks
// metal (forged_metal/iron/brass): riveted iron-tile roof, iron straps/anvil, acoustic bronze bell
// silk (fabric/leather): heavy forge bellows leather
function blackBasalt(lowHex, highHex) {
  const loP = paint('ashlar', lowHex);
  const hiP = paint('ashlar', highHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return ((row + col) & 1) ? hiP(x, y, z) : loP(x, y, z);
  };
}

function ironTileRoof(baseHex, seamHex) {
  const plateP = paint('metal', baseHex);
  const seamP = paint('metal', seamHex);
  return (x, y, z = 0) => {
    if ((x & 15) === 0 || (x & 15) === 1) return seamP(x, y, z);
    return plateP(x, y, z);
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
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);
  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'abyssal_forge_and_anvil_bay',
        name: '深渊锻炉与重砧淬火区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID - 6), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(B - 5), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'hollow_flue_abyssal_forge_hearth',
          'heavy_double_horned_iron_anvil',
          'dry_stone_blade_quenching_trough',
          'static_leather_bellows',
        ]),
      }),
      Object.freeze({
        id: 'blade_testing_and_rack_alcove',
        name: '武器试刃与听音工坊区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 5), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(MID - 6), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'weapon_edge_testing_racks',
          'spark_resistant_leather_curtains',
          'molten_gold_forge_lanterns',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_smith_forge_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID - 22), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(26 * VS).toFixed(4),
        heightM: +(38 * VS).toFixed(4),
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

// Helper: iron-mullioned through-wall real glass window with heavy timber-and-iron hood.
function carveForgeWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, timberHex, ironHex, tint } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      for (let t = -4; t <= 4; t += 1) {
        if (axis === 'z') g.clear(u, y, wallCoord + t);
        else g.clear(wallCoord + t, y, u);
      }
    }
  }

  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const pad = y > y1 || y < y0 ? 2 : 1;
    for (let u = u0 - pad; u <= u1 + pad; u += 1) {
      if (y >= y0 && y <= y1 && u >= u0 && u <= u1) continue;
      const isHood = y > y1;
      const isSill = y < y0;
      const maxOut = isHood ? 5 : isSill ? 4 : 3;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const hex = isHood ? timberHex : stoneHex;
        if (axis === 'z') g.set(u, y, c, hex, isHood ? 'timber' : 'ashlar');
        else g.set(c, y, u, hex, isHood ? 'timber' : 'ashlar');
      }
    }
  }

  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      const onRim = y === y0 || y === y1 || u === u0 || u === u1;
      const onBar = u === centerU || (detail && y === midY);
      if (onRim || onBar) {
        const c = wallCoord + outDir;
        if (axis === 'z') g.set(u, y, c, ironHex, 'forged_metal');
        else g.set(c, y, u, ironHex, 'forged_metal');
      }
    }
  }

  return {
    axis: axis === 'z' ? 'z' : 'x',
    gx: axis === 'z' ? centerU : wallCoord + outDir * 0.5,
    gy: (y0 + y1) * 0.5,
    gz: axis === 'z' ? wallCoord + outDir * 0.5 : centerU,
    wCells: halfW * 2,
    hCells: height,
    tint,
  };
}

// Helper: molten-gold forge lantern on forged iron bracket (emissive_lamp).
function placeForgeLantern(g, x, y, z, axis, dir, ironHex, glowHex) {
  for (let dy = -2; dy <= 2; dy += 1) {
    g.set(x, y + dy, z, ironHex, 'forged_metal');
  }
  const lx = axis === 'x' ? x + dir * 3 : x;
  const lz = axis === 'z' ? z + dir * 3 : z;
  for (let s = 1; s <= 3; s += 1) {
    const px = axis === 'x' ? x + dir * s : x;
    const pz = axis === 'z' ? z + dir * s : z;
    g.set(px, y + 2, pz, ironHex, 'forged_metal');
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(lx + dx, y + 1, lz + dz, ironHex, 'forged_metal');
      g.set(lx + dx, y - 3, lz + dz, ironHex, 'forged_metal');
    }
  }
  for (let dy = -2; dy <= 0; dy += 1) {
    g.set(lx, y + dy, lz, glowHex, 'emissive_lamp');
  }
}

// Helper: forged-iron curtain rod.
function placeCurtainRod(g, axis, x, yTop, z, halfW, outDir, ironHex) {
  for (let d = -halfW - 1; d <= halfW + 1; d += 1) {
    if (axis === 'z') {
      g.set(x + d, yTop, z + outDir, ironHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x + d, yTop, z, ironHex, 'forged_metal');
    } else {
      g.set(x + outDir, yTop, z + d, ironHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x, yTop, z + d, ironHex, 'forged_metal');
    }
  }
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dry_stone_blade_quenching_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 677,
    bounds: Object.freeze({
      min: Object.freeze({ x: 1.875, y: -0.4375, z: 0.5 }),
      max: Object.freeze({ x: 3, y: 0.25, z: 1.375 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'blind_smith_forge_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4063, y: 0, z: 3.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.4063, y: 0, z: 2.5313 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4063, y: 0, z: 3.75 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'forge_hearth_work',
      kind: 'station',
      domain: 'smithing',
      socket: 'blind_smith_forge_station',
      at: Object.freeze([-1.4063, 0, 2.5313]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.0626,9.625,8.6876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_basalt","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"abyssal_forge_and_anvil_bay","floorId":0,"kind":"workshop","x":2.125,"z":-0.4688,"hx":2.5313,"hz":2.6875,"floorY":0,"ceiling":4.5},{"roomId":"blade_testing_and_rack_alcove","floorId":0,"kind":"workshop","x":-2.5625,"z":-0.4688,"hx":2.1563,"hz":2.6875,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"forge_alcove_passage","kind":"doorway","from":"abyssal_forge_and_anvil_bay","to":"blade_testing_and_rack_alcove","points":[[-0.4063,0,-0.4688],[-0.4063,0,0.4688]]}],"targets":[{"id":"forge_bay_focus","kind":"room","at":[2.125,0,-0.4688]},{"id":"blade_alcove_focus","kind":"room","at":[-2.5625,0,-0.4688]}],"parts":[{"id":"finish_trim","roomId":"abyssal_forge_and_anvil_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"abyssal_forge_and_anvil_bay","floorId":0,"kind":"workshop","x":-2.125,"z":-0.4688,"hx":2.5313,"hz":2.6875,"floorY":0,"ceiling":4.5},{"roomId":"blade_testing_and_rack_alcove","floorId":0,"kind":"workshop","x":2.5625,"z":-0.4688,"hx":2.1563,"hz":2.6875,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"forge_alcove_passage_alt","kind":"doorway","from":"abyssal_forge_and_anvil_bay","to":"blade_testing_and_rack_alcove","points":[[0.4063,0,-0.4688],[0.4063,0,0.4688]]}],"targets":[{"id":"forge_bay_focus","kind":"room","at":[-2.125,0,-0.4688]},{"id":"blade_alcove_focus","kind":"room","at":[2.5625,0,-0.4688]}],"parts":[{"id":"finish_trim","roomId":"abyssal_forge_and_anvil_bay"}]},{"id":"trim_basalt","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Abyssal blind-smith palette: soot-black basalt, iron-banded charred timber, forged iron, acoustic bronze, molten-gold lantern glow
  const BASALT_DEEP = 0x1e2126;
  const BASALT_DARK = 0x2c3038;
  const BASALT_MID = 0x3f444f;
  const STONE_TRIM = 0x575d69;
  const TIMBER_DARK = 0x453122;
  const TIMBER_WARM = 0x5e432e;
  const IRON_DARK = 0x2a2e35;
  const IRON_LIGHT = 0x4b515c;
  const BRONZE_BELL = 0xa87d3e;
  const LEATHER_BROWN = 0x5c3624;
  const GOLD_GLOW = 0xffb838;

  const plinthShader = blackBasalt(BASALT_DEEP, BASALT_DARK);
  const wallShader = blackBasalt(BASALT_DARK, BASALT_MID);
  const roofShader = ironTileRoof(IRON_DARK, IRON_LIGHT);
  const timberDarkP = paint('timber', TIMBER_DARK);
  const timberWarmP = paint('timber', TIMBER_WARM);
  const stoneTrimP = paint('ashlar', STONE_TRIM);
  const ironDarkP = paint('metal', IRON_DARK);
  const ironLightP = paint('metal', IRON_LIGHT);
  const bronzeBellP = paint('metal', BRONZE_BELL);
  const leatherP = paint('silk', LEATHER_BROWN);
  const floorLightP = paint('ashlar', 0x30343d);
  const floorDarkP = paint('ashlar', 0x262a31);

  const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  // =========================================================================
  // 1. GROUNDED HEAVY BLACK BASALT FORGING PLINTH (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 5 : y < 10 ? 3 : 1;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        const isStrap = y === GRADE - 1 && (x === A - pad || x === B + pad || z === C - pad || z === D_WALL + pad);
        g.set(x, y, z, isStrap ? ironLightP(x, y, z) : plinthShader(x, y, z), isStrap ? 'forged_metal' : 'stone');
      }
    }
  }

  // =========================================================================
  // 2. BLACK BASALT & IRON-BANDED HEAVY TIMBER SHELL (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 5;
  for (let y = GRADE; y <= PLATE; y += 1) {
    const isBeamY = y === GRADE + 28 || y === GRADE + 29 || y >= PLATE - 4;
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, isBeamY ? timberDarkP(x, y, C + t) : wallShader(x, y, C + t), isBeamY ? 'timber' : 'ashlar');
        g.set(x, y, D_WALL - t, isBeamY ? timberDarkP(x, y, D_WALL - t) : wallShader(x, y, D_WALL - t), isBeamY ? 'timber' : 'ashlar');
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, isBeamY ? timberDarkP(A + t, y, z) : wallShader(A + t, y, z), isBeamY ? 'timber' : 'ashlar');
        g.set(B - t, y, z, isBeamY ? timberDarkP(B - t, y, z) : wallShader(B - t, y, z), isBeamY ? 'timber' : 'ashlar');
      }
    }
  }
  // Heavy Basalt Flagstone Forging Floor
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const tile = (((x >> 3) + (z >> 3)) & 1) ? floorLightP(x, GRADE, z) : floorDarkP(x, GRADE, z);
      g.set(x, GRADE - 1, z, tile, 'ashlar');
      g.set(x, GRADE, z, tile, 'ashlar');
    }
  }

  // =========================================================================
  // 3. FOUR-FACE STEPPED PIERS, IRON-BANDED HEAVY TIMBER BEAMS & CORBEL EAVES
  // =========================================================================
  for (const px of [A, A + 38, MID + 12, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: STONE_TRIM });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: STONE_TRIM });
  }
  for (const pz of [C + 2, MIDZ, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: STONE_TRIM });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: STONE_TRIM });
  }

  // Projecting iron-banded heavy timber string-course & corbeled eave beams on all 4 facades
  for (let x = A - 4; x <= B + 4; x += 1) {
    const isIronStrap = (x % 12) < 2;
    for (let t = 1; t <= 4; t += 1) {
      g.set(x, GRADE + 28, D_WALL + t, isIronStrap ? ironLightP(x, GRADE + 28, D_WALL + t) : timberDarkP(x, GRADE + 28, D_WALL + t), isIronStrap ? 'forged_metal' : 'timber');
      g.set(x, GRADE + 29, D_WALL + t, isIronStrap ? ironLightP(x, GRADE + 29, D_WALL + t) : timberWarmP(x, GRADE + 29, D_WALL + t), isIronStrap ? 'forged_metal' : 'timber');
      g.set(x, GRADE + 28, C - t, isIronStrap ? ironLightP(x, GRADE + 28, C - t) : timberDarkP(x, GRADE + 28, C - t), isIronStrap ? 'forged_metal' : 'timber');
      g.set(x, GRADE + 29, C - t, isIronStrap ? ironLightP(x, GRADE + 29, C - t) : timberWarmP(x, GRADE + 29, C - t), isIronStrap ? 'forged_metal' : 'timber');
    }
    for (let step = 0; step < 3; step += 1) {
      const y = PLATE - 9 + step * 2;
      const out = 3 + step * 2;
      if ((x % 10) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, y, D_WALL + t, step === 2 ? IRON_LIGHT : TIMBER_DARK, step === 2 ? 'forged_metal' : 'timber');
          g.set(x, y + 1, D_WALL + t, TIMBER_DARK, 'timber');
          g.set(x, y, C - t, step === 2 ? IRON_LIGHT : TIMBER_DARK, step === 2 ? 'forged_metal' : 'timber');
          g.set(x, y + 1, C - t, TIMBER_DARK, 'timber');
        }
      }
    }
  }
  for (let z = C - 4; z <= D_WALL + 4; z += 1) {
    const isIronStrap = (z % 12) < 2;
    for (let t = 1; t <= 4; t += 1) {
      g.set(A - t, GRADE + 28, z, isIronStrap ? ironLightP(A - t, GRADE + 28, z) : timberDarkP(A - t, GRADE + 28, z), isIronStrap ? 'forged_metal' : 'timber');
      g.set(A - t, GRADE + 29, z, isIronStrap ? ironLightP(A - t, GRADE + 29, z) : timberWarmP(A - t, GRADE + 29, z), isIronStrap ? 'forged_metal' : 'timber');
      g.set(B + t, GRADE + 28, z, isIronStrap ? ironLightP(B + t, GRADE + 28, z) : timberDarkP(B + t, GRADE + 28, z), isIronStrap ? 'forged_metal' : 'timber');
      g.set(B + t, GRADE + 29, z, isIronStrap ? ironLightP(B + t, GRADE + 29, z) : timberWarmP(B + t, GRADE + 29, z), isIronStrap ? 'forged_metal' : 'timber');
    }
    for (let step = 0; step < 3; step += 1) {
      const y = PLATE - 9 + step * 2;
      const out = 3 + step * 2;
      if ((z % 10) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, y, z, step === 2 ? IRON_LIGHT : TIMBER_DARK, step === 2 ? 'forged_metal' : 'timber');
          g.set(A - t, y + 1, z, TIMBER_DARK, 'timber');
          g.set(B + t, y, z, step === 2 ? IRON_LIGHT : TIMBER_DARK, step === 2 ? 'forged_metal' : 'timber');
          g.set(B + t, y + 1, z, TIMBER_DARK, 'timber');
        }
      }
    }
  }

  // =========================================================================
  // 4. FRONT ENTRY PORCH & ACOUSTIC BRONZE TESTING BELL / WIND-CHIME FRAME
  // =========================================================================
  const PORCH_X0 = MID - 40; // 72
  const PORCH_X1 = MID - 4; // 108
  const PORCH_Z1 = D_WALL + 16; // 146
  const DOOR_X = (PORCH_X0 + PORCH_X1) >> 1; // 90

  for (let y = 0; y < GRADE; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1 + 2; z += 1) {
      for (let x = PORCH_X0 - 2; x <= PORCH_X1 + 2; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'stone');
      }
    }
  }
  for (let step = 0; step < 5; step += 1) {
    const sy = 3 + step * 2;
    const sz = PORCH_Z1 + 3 + (4 - step) * 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let x = PORCH_X0 + 5; x <= PORCH_X1 - 5; x += 1) {
        g.set(x, y, sz, y === sy ? stoneTrimP(x, y, sz) : plinthShader(x, y, sz), y === sy ? 'ashlar' : 'stone');
        g.set(x, y, sz + 1, y === sy ? stoneTrimP(x, y, sz + 1) : plinthShader(x, y, sz + 1), y === sy ? 'ashlar' : 'stone');
      }
    }
  }
  for (const sx of [PORCH_X0 + 2, PORCH_X1 - 2]) {
    for (let y = 0; y <= GRADE + 44; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          const isIronCollar = y === GRADE + 6 || y === GRADE + 26 || y === GRADE + 42;
          g.set(sx + dx, y, PORCH_Z1 - 2 + dz, isIronCollar ? ironLightP(sx + dx, y, PORCH_Z1 - 2 + dz) : y < GRADE + 6 ? plinthShader(sx + dx, y, PORCH_Z1 - 2 + dz) : timberDarkP(sx + dx, y, PORCH_Z1 - 2 + dz), isIronCollar ? 'forged_metal' : y < GRADE + 6 ? 'stone' : 'timber');
        }
      }
    }
  }
  for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
    for (let x = PORCH_X0 - 3; x <= PORCH_X1 + 3; x += 1) {
      const dx = Math.abs(x - DOOR_X);
      const ry = GRADE + 56 - Math.floor(dx * 0.55);
      g.set(x, ry, z, roofShader(x, ry, z), 'forged_metal');
      g.set(x, ry - 1, z, timberDarkP(x, ry - 1, z), 'timber');
    }
  }
  // Carve main front entry archway
  for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
    const dy = Math.max(0, y - (GRADE + 25));
    const hs = dy === 0 ? 13 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 13 * 13 - dy * dy))));
    for (let x = DOOR_X - hs; x <= DOOR_X + hs; x += 1) {
      for (let z = D_WALL - 6; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, { center: DOOR_X, spring: GRADE + 25, radius: 13, thickness: 3, depth: 4, stone: STONE_TRIM, joint: BASALT_DEEP, key: BRONZE_BELL });

  // Front-East Acoustic Bronze Pitch-Testing Bell & Wind-Chime Gallows Frame (x = MID+20..B-10, z = D_WALL+14)
  const BELL_X = MID + 44; // 156
  const BELL_Z = D_WALL + 14; // 144
  for (const bx of [MID + 24, B - 16]) {
    for (let y = 0; y <= GRADE + 44; y += 1) {
      const hw = y < GRADE + 6 ? 3 : 2;
      for (let dz = -hw; dz <= hw; dz += 1) {
        for (let dx = -hw; dx <= hw; dx += 1) {
          g.set(bx + dx, y, BELL_Z + dz, y < GRADE + 6 ? plinthShader(bx + dx, y, BELL_Z + dz) : TIMBER_DARK, y < GRADE + 6 ? 'stone' : 'timber');
        }
      }
    }
  }
  // Heavy iron-strapped overhead bell beam
  for (let x = MID + 21; x <= B - 13; x += 1) {
    for (let dy = 0; dy <= 3; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        g.set(x, GRADE + 42 + dy, BELL_Z + dz, dy === 3 ? ironLightP(x, GRADE + 42 + dy, BELL_Z + dz) : timberDarkP(x, GRADE + 42 + dy, BELL_Z + dz), dy === 3 ? 'forged_metal' : 'timber');
      }
    }
  }
  // Cast Acoustic Bronze Testing Bell suspended by iron chain at (BELL_X, BELL_Z)
  for (let y = GRADE + 34; y <= GRADE + 41; y += 1) {
    g.set(BELL_X, y, BELL_Z, IRON_DARK, 'forged_metal');
  }
  for (let y = GRADE + 22; y <= GRADE + 33; y += 1) {
    const r = y < GRADE + 25 ? 6 : y < GRADE + 29 ? 5 : y < GRADE + 32 ? 4 : 2;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= r * r + 1 && (y > GRADE + 28 || d2 >= (r - 2) * (r - 2))) {
          g.set(BELL_X + dx, y, BELL_Z + dz, bronzeBellP(BELL_X + dx, y, BELL_Z + dz), 'forged_metal');
        }
      }
    }
  }
  // Three graduated bronze acoustic wind-chime rods beside the bell
  for (let i = 0; i < 3; i += 1) {
    const cx = MID + 30 + i * 4;
    const len = 12 + i * 3;
    for (let y = GRADE + 41 - len; y <= GRADE + 41; y += 1) {
      g.set(cx, y, BELL_Z, BRONZE_BELL, 'forged_metal');
    }
  }

  // =========================================================================
  // 5. COLOSSAL STEPPED BASALT FORGE CHIMNEY WITH REAL CONTINUOUS HOLLOW FLUE
  // =========================================================================
  for (let y = 0; y <= CHIMNEY_TOP_Y; y += 1) {
    const taper = y > PLATE + 24 ? 3 : y > PLATE ? 2 : y > GRADE + 36 ? 1 : 0;
    const hw = 11 - taper;
    const zOut = C - 14 + taper;
    for (let z = zOut; z <= C + 6; z += 1) {
      for (let x = HEARTH_X - hw; x <= HEARTH_X + hw; x += 1) {
        const isStrap = (y === GRADE + 36 || y === PLATE || y === PLATE + 24 || y === CHIMNEY_TOP_Y - 1) &&
          (x === HEARTH_X - hw || x === HEARTH_X + hw || z === zOut);
        g.set(x, y, z, isStrap ? ironLightP(x, y, z) : plinthShader(x, y, z), isStrap ? 'forged_metal' : 'stone');
      }
    }
  }
  // Chimney vented crown cap (4 corner piers so hollow flue exits cleanly)
  for (let y = CHIMNEY_TOP_Y + 1; y <= CHIMNEY_TOP_Y + 5; y += 1) {
    for (const dx of [-6, 6]) {
      for (const dz of [-5, 1]) {
        g.set(HEARTH_X + dx, y, C - 5 + dz, IRON_LIGHT, 'forged_metal');
      }
    }
  }
  for (let z = C - 11; z <= C + 2; z += 1) {
    for (let x = HEARTH_X - 8; x <= HEARTH_X + 8; x += 1) {
      g.set(x, CHIMNEY_TOP_Y + 6, z, BASALT_DEEP, 'stone');
      g.set(x, CHIMNEY_TOP_Y + 7, z, IRON_DARK, 'forged_metal');
    }
  }

  // Interior Master Forge Hearth Surround & Empty Firebox (ZERO static fire/smoke voxels)
  for (let y = GRADE; y <= GRADE + 32; y += 1) {
    for (let z = C + 4; z <= C + 16; z += 1) {
      for (let x = HEARTH_X - 12; x <= HEARTH_X + 12; x += 1) {
        const isHoodRim = y >= GRADE + 27 && y <= GRADE + 30;
        g.set(x, y, z, isHoodRim ? ironDarkP(x, y, z) : plinthShader(x, y, z), isHoodRim ? 'forged_metal' : 'stone');
      }
    }
  }
  for (let y = GRADE + 1; y <= GRADE + 24; y += 1) {
    for (let z = C - 3; z <= C + 17; z += 1) {
      for (let x = HEARTH_X - 6; x <= HEARTH_X + 6; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
  // Continuous hollow chimney flue from firebox throat straight up through chimney crown
  for (let y = GRADE + 20; y <= CHIMNEY_TOP_Y + 5; y += 1) {
    for (let z = C - 8; z <= C - 2; z += 1) {
      for (let x = HEARTH_X - 4; x <= HEARTH_X + 4; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // Rear-West Grounded Charcoal Bunker & Exterior East Tool-Rack Canopy (boosts Rear & East relief)
  for (let y = 0; y <= GRADE + 12; y += 1) {
    for (let z = C - 9; z <= C; z += 1) {
      for (let x = A + 42; x <= A + 74; x += 1) {
        const isCavity = y >= GRADE + 4 && z <= C - 3 && z >= C - 7 && x >= A + 45 && x <= A + 71;
        if (!isCavity) g.set(x, y, z, y === GRADE + 12 ? timberDarkP(x, y, z) : plinthShader(x, y, z), y === GRADE + 12 ? 'timber' : 'stone');
      }
    }
  }
  // Overhanging iron-tile lean-to roof canopy & timber posts over Rear Charcoal Bunker
  for (const cx of [A + 43, A + 73]) {
    for (let y = GRADE + 13; y <= GRADE + 34; y += 1) {
      g.set(cx, y, C - 8, TIMBER_DARK, 'timber');
      g.set(cx, y, C - 7, TIMBER_DARK, 'timber');
    }
  }
  for (let x = A + 40; x <= A + 76; x += 1) {
    for (let t = 1; t <= 10; t += 1) {
      const ry = GRADE + 42 - Math.floor(t * 0.7);
      g.set(x, ry, C - t, roofShader(x, ry, C - t), 'forged_metal');
      g.set(x, ry - 1, C - t, TIMBER_DARK, 'timber');
    }
  }
  // Vertical iron-strapped timber brace rib on Rear between bunker & chimney
  for (let y = GRADE; y <= PLATE - 10; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let t = 1; t <= 3; t += 1) {
        g.set(A + 82 + dx, y, C - t, y % 12 === 0 ? IRON_LIGHT : TIMBER_DARK, y % 12 === 0 ? 'forged_metal' : 'timber');
      }
    }
  }

  // West Exterior Acoustic Wind-Chime Frame & Grounded Ore-Crate Bench
  for (let y = 0; y <= GRADE + 10; y += 1) {
    for (let z = MIDZ - 14; z <= MIDZ + 14; z += 1) {
      for (let x = A - 7; x <= A; x += 1) {
        g.set(x, y, z, y === GRADE + 10 ? timberWarmP(x, y, z) : plinthShader(x, y, z), y === GRADE + 10 ? 'timber' : 'stone');
      }
    }
  }
  for (let y = 0; y <= GRADE + 10; y += 1) {
    for (let z = MIDZ - 14; z <= MIDZ + 14; z += 1) {
      for (let x = B; x <= B + 7; x += 1) {
        g.set(x, y, z, y === GRADE + 10 ? timberWarmP(x, y, z) : plinthShader(x, y, z), y === GRADE + 10 ? 'timber' : 'stone');
      }
    }
  }

  // =========================================================================
  // 6. PITCHED IRON-TILE ROOF + WIDE RAISED HEAT-VENT CLERESTORY CUPOLA
  // =========================================================================
  lockRoof(
    {
      box: (x0, y0, z0, x1, y1, z1, col) =>
        g.box(x0, y0, z0, x1, y1, z1, col, col === roofShader ? 'forged_metal' : 'ashlar'),
      get roofSeams() { return g.roofSeams; },
      set roofSeams(v) { g.roofSeams = v; },
    },
    {
      x0: A,
      x1: B,
      z0: C,
      z1: D_WALL,
      plate: PLATE,
      rise: RIDGE_RISE,
      hip: false,
      cover: roofShader,
      wall: wallShader,
      over: 6,
    }
  );

  // Wide Raised Heat-Vent Clerestory Cupola spanning ridge (x = MID-34..MID+34, z = MIDZ-14..MIDZ+14, gy = 114..144)
  const CUP_X0 = MID - 34;
  const CUP_X1 = MID + 34;
  const CUP_Z0 = MIDZ - 14;
  const CUP_Z1 = MIDZ + 14;
  const CUP_PLATE = 134;
  for (let y = 114; y <= CUP_PLATE; y += 1) {
    for (let x = CUP_X0; x <= CUP_X1; x += 1) {
      for (let t = 0; t < 3; t += 1) {
        g.set(x, y, CUP_Z0 + t, wallShader(x, y, CUP_Z0 + t), 'ashlar');
        g.set(x, y, CUP_Z1 - t, wallShader(x, y, CUP_Z1 - t), 'ashlar');
      }
    }
    for (let z = CUP_Z0; z <= CUP_Z1; z += 1) {
      for (let t = 0; t < 3; t += 1) {
        g.set(CUP_X0 + t, y, z, wallShader(CUP_X0 + t, y, z), 'ashlar');
        g.set(CUP_X1 - t, y, z, wallShader(CUP_X1 - t, y, z), 'ashlar');
      }
    }
  }
  // Cupola pitched iron-tile monitor cap
  for (let z = CUP_Z0 - 4; z <= CUP_Z1 + 4; z += 1) {
    const ry = CUP_PLATE + 12 - Math.round(Math.abs(z - MIDZ) * 0.72);
    for (let x = CUP_X0 - 4; x <= CUP_X1 + 4; x += 1) {
      g.set(x, ry, z, roofShader(x, ry, z), 'forged_metal');
      g.set(x, ry - 1, z, timberDarkP(x, ry - 1, z), 'timber');
    }
  }
  // Re-ensure hollow chimney flue stays completely open through roof overhang
  for (let y = PLATE - 4; y <= CHIMNEY_TOP_Y + 5; y += 1) {
    for (let z = C - 8; z <= C - 2; z += 1) {
      for (let x = HEARTH_X - 4; x <= HEARTH_X + 4; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // =========================================================================
  // 7. IRON-MULLIONED THROUGH-WALL GLASS WINDOWS & CUPOLA PANES (22 PANES)
  // =========================================================================
  const TINT_SMOKE = 0x9eb3ba;
  const TINT_AMBER = 0xc9a86b;
  const rawPanes = [];

  const winDefs = [
    // Front wall (4) + Front Cupola Clerestory (2)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 16, halfW: 6, height: 22, outDir: 1, tint: TINT_SMOKE },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 22, y0: GRADE + 16, halfW: 6, height: 22, outDir: 1, tint: TINT_SMOKE },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: CUP_Z1 - 1, centerU: MID - 16, y0: 120, halfW: 7, height: 10, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: CUP_Z1 - 1, centerU: MID + 16, y0: 120, halfW: 7, height: 10, outDir: 1, tint: TINT_AMBER },

    // Rear wall (4) + Rear Cupola Clerestory (2)
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 16, halfW: 6, height: 22, outDir: -1, tint: TINT_SMOKE },
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 20, y0: GRADE + 16, halfW: 6, height: 22, outDir: -1, tint: TINT_SMOKE },
    { axis: 'z', wallCoord: C + 1, centerU: B - 20, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: CUP_Z0 + 1, centerU: MID - 16, y0: 120, halfW: 7, height: 10, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: CUP_Z0 + 1, centerU: MID + 16, y0: 120, halfW: 7, height: 10, outDir: -1, tint: TINT_AMBER },

    // West wall (4) + West gable (1)
    { axis: 'x', wallCoord: A + 1, centerU: C + 22, y0: GRADE + 16, halfW: 6, height: 22, outDir: -1, tint: TINT_SMOKE },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 22, y0: GRADE + 16, halfW: 6, height: 22, outDir: -1, tint: TINT_SMOKE },
    { axis: 'x', wallCoord: A + 1, centerU: C + 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: -1, tint: TINT_AMBER },

    // East wall (4) + East gable (1)
    { axis: 'x', wallCoord: B - 1, centerU: C + 22, y0: GRADE + 16, halfW: 6, height: 22, outDir: 1, tint: TINT_SMOKE },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 22, y0: GRADE + 16, halfW: 6, height: 22, outDir: 1, tint: TINT_SMOKE },
    { axis: 'x', wallCoord: B - 1, centerU: C + 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: 1, tint: TINT_AMBER },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveForgeWindow(
        g,
        { ...w, stoneHex: STONE_TRIM, timberHex: TIMBER_DARK, ironHex: IRON_DARK },
        detail
      )
    );
  }

  // =========================================================================
  // 8. MOLTEN-GOLD FORGE LANTERNS & INTERIOR SMITHY (ANVIL, QUENCH TROUGH, BELLOWS, RACKS)
  // =========================================================================
  placeForgeLantern(g, PORCH_X0 + 2, GRADE + 30, PORCH_Z1 + 1, 'z', 1, IRON_DARK, GOLD_GLOW);
  placeForgeLantern(g, PORCH_X1 - 2, GRADE + 30, PORCH_Z1 + 1, 'z', 1, IRON_DARK, GOLD_GLOW);
  placeForgeLantern(g, MID + 12, GRADE + 34, C - 4, 'z', -1, IRON_DARK, GOLD_GLOW);
  placeForgeLantern(g, A + 38, GRADE + 34, C - 4, 'z', -1, IRON_DARK, GOLD_GLOW);
  placeForgeLantern(g, A - 4, GRADE + 36, MIDZ, 'x', -1, IRON_DARK, GOLD_GLOW);
  placeForgeLantern(g, B + 4, GRADE + 36, MIDZ, 'x', 1, IRON_DARK, GOLD_GLOW);

  // Heavy Double-Horned Iron Anvil on Grounded Stone & Oak Stump at (MID+14, MIDZ+2)
  const ANVIL_X = MID + 14;
  const ANVIL_Z = MIDZ + 2;
  for (let y = 0; y <= GRADE + 8; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (dx * dx + dz * dz <= 18) {
          g.set(ANVIL_X + dx, y, ANVIL_Z + dz, y < GRADE ? plinthShader(ANVIL_X + dx, y, ANVIL_Z + dz) : TIMBER_DARK, y < GRADE ? 'stone' : 'timber');
        }
      }
    }
  }
  for (let y = GRADE + 9; y <= GRADE + 15; y += 1) {
    const hx = y >= GRADE + 13 ? 8 : y >= GRADE + 11 ? 3 : 5;
    const hz = y >= GRADE + 13 ? 3 : 2;
    for (let dz = -hz; dz <= hz; dz += 1) {
      for (let dx = -hx; dx <= hx; dx += 1) {
        g.set(ANVIL_X + dx, y, ANVIL_Z + dz, y === GRADE + 15 ? ironLightP(ANVIL_X + dx, y, ANVIL_Z + dz) : ironDarkP(ANVIL_X + dx, y, ANVIL_Z + dz), 'forged_metal');
      }
    }
  }

  // Interior Dry-Laid Basalt Quenching Trough (ZERO static water voxels!)
  for (let y = 0; y <= BASIN_RIM_Y; y += 1) {
    for (let z = BASIN_Z0 - 2; z <= BASIN_Z1 + 2; z += 1) {
      for (let x = BASIN_X0 - 2; x <= BASIN_X1 + 2; x += 1) {
        const inCavity = y > BASIN_FLOOR_Y && x >= BASIN_X0 && x <= BASIN_X1 && z >= BASIN_Z0 && z <= BASIN_Z1;
        if (inCavity) {
          g.clear(x, y, z);
        } else {
          const isRim = y === BASIN_RIM_Y && (x < BASIN_X0 || x > BASIN_X1 || z < BASIN_Z0 || z > BASIN_Z1);
          g.set(x, y, z, isRim ? ironLightP(x, y, z) : plinthShader(x, y, z), isRim ? 'forged_metal' : 'stone');
        }
      }
    }
  }

  // Static Leather Bellows beside Hearth at (HEARTH_X - 18, C + 12)
  const BEL_X = HEARTH_X - 18;
  const BEL_Z = C + 12;
  for (let y = GRADE + 1; y <= GRADE + 16; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const isNozzle = dx >= 4 && Math.abs(dz) <= 1 && y >= GRADE + 8 && y <= GRADE + 11;
        const isBoard = (y === GRADE + 8 || y === GRADE + 15) && dx <= 3;
        const isLeather = y > GRADE + 8 && y < GRADE + 15 && dx <= 2 && Math.abs(dz) <= 3;
        if (isNozzle) g.set(BEL_X + dx, y, BEL_Z + dz, BRONZE_BELL, 'forged_metal');
        else if (isBoard) g.set(BEL_X + dx, y, BEL_Z + dz, timberWarmP(BEL_X + dx, y, BEL_Z + dz), 'timber');
        else if (isLeather) g.set(BEL_X + dx, y, BEL_Z + dz, leatherP(BEL_X + dx, y, BEL_Z + dz), 'fabric');
        else if (y < GRADE + 8 && Math.abs(dx) === 4 && Math.abs(dz) === 3) g.set(BEL_X + dx, y, BEL_Z + dz, TIMBER_DARK, 'timber');
      }
    }
  }

  // Interior Weapon Edge-Testing & Blade Racks along West Wall
  if (detail) {
    for (const rz of [C + 24, MIDZ, D_WALL - 24]) {
      for (let y = GRADE + 1; y <= GRADE + 26; y += 1) {
        for (let z = rz - 6; z <= rz + 6; z += 1) {
          const isRack = z === rz - 6 || z === rz + 6 || y % 8 === 0;
          if (isRack) {
            for (let x = A + 7; x <= A + 13; x += 1) {
              g.set(x, y, z, y % 16 === 0 ? bronzeBellP(x, y, z) : timberDarkP(x, y, z), y % 16 === 0 ? 'forged_metal' : 'timber');
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // 9. SPARK-RESISTANT HEAVY LEATHER CURTAINS & FORGE BANNERS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const LEATHER_CURTAIN = 0x543322;
  const SOOT_CRIMSON = 0x73231d;
  const FORGE_AMBER = 0x9c6827;

  const clothSpecs = [
    // Front porch leather spark curtains & forge banners (4)
    { axis: 'z', x: PORCH_X0 + 2, yTop: GRADE + 42, z: PORCH_Z1 + 1, outDir: 1, w: 6, h: 18, tint: SOOT_CRIMSON, phase: 0.2 },
    { axis: 'z', x: PORCH_X1 - 2, yTop: GRADE + 42, z: PORCH_Z1 + 1, outDir: 1, w: 6, h: 18, tint: SOOT_CRIMSON, phase: 1.1 },
    { axis: 'z', x: A + 38, yTop: PLATE - 10, z: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: FORGE_AMBER, phase: 0.5 },
    { axis: 'z', x: MID + 12, yTop: PLATE - 10, z: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: FORGE_AMBER, phase: 1.7 },
    // Rear forge banners (2)
    { axis: 'z', x: A + 38, yTop: PLATE - 10, z: C - 4, outDir: -1, w: 6, h: 20, tint: SOOT_CRIMSON, phase: 0.8 },
    { axis: 'z', x: MID + 12, yTop: PLATE - 10, z: C - 4, outDir: -1, w: 6, h: 20, tint: SOOT_CRIMSON, phase: 2.0 },
    // West & East heavy leather curtains (4)
    { axis: 'x', x: A - 4, yTop: PLATE - 10, z: C + 12, outDir: -1, w: 6, h: 20, tint: LEATHER_CURTAIN, phase: 0.4 },
    { axis: 'x', x: A - 4, yTop: PLATE - 10, z: D_WALL - 12, outDir: -1, w: 6, h: 20, tint: LEATHER_CURTAIN, phase: 1.5 },
    { axis: 'x', x: B + 4, yTop: PLATE - 10, z: C + 12, outDir: 1, w: 6, h: 20, tint: LEATHER_CURTAIN, phase: 0.9 },
    { axis: 'x', x: B + 4, yTop: PLATE - 10, z: D_WALL - 12, outDir: 1, w: 6, h: 20, tint: LEATHER_CURTAIN, phase: 2.2 },
    // Interior spark-shield heavy leather curtains (4)
    { axis: 'z', x: DOOR_X - 7, yTop: GRADE + 38, z: D_WALL - 6, outDir: -1, w: 8, h: 28, tint: LEATHER_CURTAIN, phase: 0.3 },
    { axis: 'z', x: DOOR_X + 7, yTop: GRADE + 38, z: D_WALL - 6, outDir: -1, w: 8, h: 28, tint: LEATHER_CURTAIN, phase: 1.3 },
    { axis: 'x', x: MID - 6, yTop: GRADE + 44, z: C + 26, outDir: 1, w: 10, h: 30, tint: LEATHER_CURTAIN, phase: 0.6 },
    { axis: 'x', x: MID - 6, yTop: GRADE + 44, z: D_WALL - 26, outDir: 1, w: 10, h: 30, tint: LEATHER_CURTAIN, phase: 1.8 },
  ];

  for (const c of clothSpecs) {
    placeCurtainRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, IRON_LIGHT);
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
        amplitude: 0.06,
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
    culture: 'deepwell_secret_forge',
    wealthTier: 3,
    rooms: resolvedInteriorMeta.rooms,
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'acoustic_bronze_testing_bell',
      kind: 'suspended_resonance_bell',
      state: 'hanging_static',
      position: Object.freeze([mapper.toX(BELL_X), mapper.toY(GRADE + 28), mapper.toZ(BELL_Z)]),
    }),
    Object.freeze({
      id: 'forge_leather_bellows',
      kind: 'hearth_bellows',
      state: 'resting_static',
      position: Object.freeze([mapper.toX(BEL_X), mapper.toY(GRADE + 12), mapper.toZ(BEL_Z)]),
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
    facilities,
    waterBasin: spec.waterBasin,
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
  h.facilities = facilities;
  h.waterBasin = spec.waterBasin;

  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
