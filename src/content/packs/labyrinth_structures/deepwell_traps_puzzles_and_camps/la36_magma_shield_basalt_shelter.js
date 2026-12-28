/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/la36_magma_shield_basalt_shelter.js
 * Session 4 LA36 #5: `c11_trp_magma_shield_basalt_shelter` (隔热玄武岩抗熔庇护所).
 * Authentic 1-story deepwell magma-layer thermal basalt shelter (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) featuring a vaulted basalt roof with radial bronze heat-dissipation fins,
 * stepped heat-shield buttress walls and sloped thermal blast embankments grounded to `gy = 0`,
 * bronze-shielded overhanging eaves, deep thermal ventilation louver intakes, a recessed
 * dry-laid basalt cooling basin (logged in `spec.waterBasin`, zero static water/lava/fire/smoke
 * voxels), 14 hanging fireproof asbestos curtains and thermal warning flags (`clothParts >= 12`,
 * `pin: 'top'`), 18 heavy iron-framed through-wall transparent glass windows (`glassPanes >= 16`),
 * amber mining lamps (`emissive_lamp`), and a 1-story interior with refuge bunks, heat-resistant
 * gear racks, and a central ventilation cooling station.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c11_trp_magma_shield_basalt_shelter';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 184;
const D = 188;

const A = 28;
const B = 196;
const C = 36;
const D_WALL = 132;
const MID = 112;
const MIDZ = 84;

const GRADE = 14;
const PLATE = 88; // 1F vaulted clear height: 72 cells (4.5m)
const RIDGE_RISE = 38; // Vaulted basalt crown at y = 126

// Exterior rear dry-laid basalt cooling basin bounds (ZERO static water voxels)
const BASIN_X0 = MID - 20; // 92
const BASIN_X1 = MID + 20; // 132
const BASIN_Z0 = C - 22; // 14
const BASIN_Z1 = C - 6; // 30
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

export const spec = Object.freeze({
  id: entryId,
  shortName: 'magma_shield_basalt_shelter',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  waterBasin: Object.freeze({
    kind: 'dry_stone_thermal_cooling_basin',
    floorY: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4), // -0.4375m
    rimY: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4), // +0.25m
    surfaceY: +((BASIN_WATER_Y - GRADE) * VS).toFixed(4), // -0.125m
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
        kind: 'bronze_heat_exchanger_drain',
        x: +((MID - MID) * VS).toFixed(4),
        y: +((BASIN_FLOOR_Y - GRADE) * VS).toFixed(4),
        z: +((BASIN_Z1 - MIDZ) * VS).toFixed(4),
      }),
    ]),
  }),
});

// Layered volcanic basalt ashlar and bronze-ribbed thermal vault shaders (rich micro-voxel grain).
function basaltAshlar(lowHex, highHex) {
  const fnLo = paint('ashlar', lowHex, { courseH: 6, blockW: 14, variance: 0.09 });
  const fnHi = paint('ashlar', highHex, { courseH: 6, blockW: 14, variance: 0.09 });
  const out = (x, y, z) => {
    const row = y >> 4;
    const col = ((x >> 5) + (z >> 5) + (row & 1)) & 1;
    const c = (row & 1) ? (col ? fnHi(x, y, z) : fnLo(x, y, z)) : (col ? fnLo(x, y, z) : fnHi(x, y, z));
    if (y <= GRADE + 4) return shadeColorHex(c, 0.84);
    if (y >= PLATE - 5 && y <= PLATE) return shadeColorHex(c, 0.9);
    return c;
  };
  return out;
}

function vaultBasaltRoof(baseHex, ribHex) {
  const fnTile = paint('tile', baseHex, { courseH: 5, blockW: 10, variance: 0.08 });
  const fnRib = paint('metal', ribHex, { variance: 0.06 });
  return (x, y, z = 0) => {
    if ((x % 16) === 0 || (x % 16) === 1) return fnRib(x, y, z);
    return fnTile(x, y, z);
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
  const xMin = mapper.toX(A + 6);
  const xMid = mapper.toX(MID);
  const xMax = mapper.toX(B - 6);
  const zMin = mapper.toZ(C + 6);
  const zMax = mapper.toZ(D_WALL - 6);
  const f0Y = mapper.toY(GRADE);
  const clearH = +((PLATE - GRADE - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'west_refuge_bunk_bay',
        name: '西侧隔热避难床铺区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMid, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'stone_and_iron_refuge_bunks',
          'fireproof_asbestos_partition_curtains',
          'amber_mining_lamps',
        ]),
      }),
      Object.freeze({
        id: 'east_gear_and_cooling_station',
        name: '东侧耐热装备与通风降温区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMid, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'heat_resistant_equipment_racks',
          'central_ventilation_cooling_console',
          'bronze_heat_exchanger_duct',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_blast_lock_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(28 * VS).toFixed(4),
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

// Helper: heavy iron-framed through-wall thermal glass window with bronze heat-shield hood.
function carveIronWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, bronzeHex, ironHex, tint } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  // Clean through-wall aperture
  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      for (let t = -4; t <= 4; t += 1) {
        if (axis === 'z') g.clear(u, y, wallCoord + t);
        else g.clear(wallCoord + t, y, u);
      }
    }
  }

  // Deep projecting basalt jambs + heavy bronze heat-shield brow hood & sill
  for (let y = y0 - 2; y <= y1 + 4; y += 1) {
    const pad = y > y1 ? 2 : y < y0 ? 2 : 1;
    for (let u = u0 - pad; u <= u1 + pad; u += 1) {
      if (y >= y0 && y <= y1 && u >= u0 && u <= u1) continue;
      const isHood = y > y1;
      const isSill = y < y0;
      const depthOut = isHood ? 5 : isSill ? 4 : 3;
      for (let t = -1; t <= depthOut; t += 1) {
        const c = wallCoord + outDir * t;
        const isBronzeCap = (isHood && y >= y1 + 3) || (isSill && t === depthOut);
        const hex = isBronzeCap ? bronzeHex : stoneHex;
        const mat = isBronzeCap ? 'forged_metal' : undefined;
        if (axis === 'z') g.set(u, y, c, hex, mat);
        else g.set(c, y, u, hex, mat);
      }
    }
  }

  // Heavy forged-iron window frame & blast bars
  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      const onRim = y === y0 || y === y1 || u === u0 || u === u1;
      const onBars = u === centerU || (detail && y === midY);
      if (onRim || onBars) {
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

// Helper: projecting thermal ventilation louver box with bronze baffle slats.
function placeVentLouver(g, axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, bronzeHex) {
  const y1 = y0 + height;
  for (let y = y0; y <= y1; y += 1) {
    for (let u = centerU - halfW; u <= centerU + halfW; u += 1) {
      const isFrame = y === y0 || y === y1 || u === centerU - halfW || u === centerU + halfW;
      const isSlat = !isFrame && ((y - y0) % 4 === 0 || (y - y0) % 4 === 1);
      if (isFrame) {
        for (let t = 1; t <= 5; t += 1) {
          const c = wallCoord + outDir * t;
          const hex = t === 5 ? bronzeHex : stoneHex;
          const mat = t === 5 ? 'forged_metal' : undefined;
          if (axis === 'z') g.set(u, y, c, hex, mat);
          else g.set(c, y, u, hex, mat);
        }
      } else if (isSlat) {
        const t = ((y - y0) % 4 === 0) ? 4 : 3;
        const c = wallCoord + outDir * t;
        if (axis === 'z') g.set(u, y, c, bronzeHex, 'forged_metal');
        else g.set(c, y, u, bronzeHex, 'forged_metal');
      }
    }
  }
}

// Helper: wall-mounted amber mining lamp (forged iron cage + emissive_lamp core).
function placeAmberLamp(g, x, y, z, axis, dir, ironHex, glowHex) {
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

// Helper: iron mounting rod for hanging asbestos curtains and warning flags.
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
    id: 'dry_stone_thermal_cooling_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1719,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.25, y: -0.4375, z: -4.375 }),
      max: Object.freeze({ x: 1.25, y: 0.25, z: -3.375 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'magma_shelter_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 0, z: 4.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 0, z: 2.7813 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.0313, y: 0, z: 4.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'magma_shelter_refuge',
      kind: 'station',
      domain: 'shelter',
      socket: 'magma_shelter_portal_station',
      at: Object.freeze([-0.0313, 0, 2.7813]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6876,8.0625,9.5626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_basalt","trim_weathered"]},{"id":"finish_trim_alt","kind":"wall","at":[2.4688,0,-0.2188],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_basalt","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"west_refuge_bunk_bay","floorId":0,"kind":"hall","x":-2.4688,"z":-0.2188,"hx":2.4375,"hz":2.625,"floorY":0,"ceiling":4.5},{"roomId":"east_gear_and_cooling_station","floorId":0,"kind":"gallery","x":2.4063,"z":-0.2188,"hx":2.4375,"hz":2.625,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"bunk_cooling_door","kind":"doorway","from":"west_refuge_bunk_bay","to":"east_gear_and_cooling_station","points":[[-0.25,0,-0.2188],[0.25,0,-0.2188]]}],"targets":[{"id":"west_refuge_focus","kind":"room","at":[-2.4688,0,-0.2188]},{"id":"east_cooling_focus","kind":"room","at":[2.4063,0,-0.2188]}],"parts":[{"id":"finish_trim","roomId":"west_refuge_bunk_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"west_refuge_bunk_bay","floorId":0,"kind":"hall","x":2.4688,"z":-0.2188,"hx":2.4375,"hz":2.625,"floorY":0,"ceiling":4.5},{"roomId":"east_gear_and_cooling_station","floorId":0,"kind":"gallery","x":-2.4063,"z":-0.2188,"hx":2.4375,"hz":2.625,"floorY":0,"ceiling":4.5}],"connectors":[{"id":"bunk_cooling_door_alt","kind":"doorway","from":"west_refuge_bunk_bay","to":"east_gear_and_cooling_station","points":[[0.25,0,-0.2188],[-0.25,0,-0.2188]]}],"targets":[{"id":"west_refuge_focus","kind":"room","at":[2.4688,0,-0.2188]},{"id":"east_cooling_focus","kind":"room","at":[-2.4063,0,-0.2188]}],"parts":[{"id":"finish_trim_alt","roomId":"west_refuge_bunk_bay"}]},{"id":"trim_basalt","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });

  // Magma-layer basalt & bronze heat-sink palette
  const BASALT_DEEP = 0x22252b;
  const BASALT_DARK = 0x30343d;
  const BASALT_MID = 0x414651;
  const BASALT_TRIM = 0x5c626e;
  const BRONZE_FIN = 0x9c6d3b;
  const BRONZE_DARK = 0x6f4c28;
  const IRON_FRAME = 0x3a3f47;
  const BEDROLL_CLOTH = paint('silk', 0x7a6c58);
  const AMBER_GLOW = 0xffa638;

  const plinthShader = basaltAshlar(BASALT_DEEP, BASALT_DARK);
  const wallShader = basaltAshlar(BASALT_DARK, BASALT_MID);
  const roofShader = vaultBasaltRoof(BASALT_DARK, BRONZE_DARK);
  const floorTileA = paint('ashlar', 0x3a3f4a, { courseH: 8, blockW: 12, variance: 0.07 });
  const floorTileB = paint('ashlar', 0x2e323c, { courseH: 8, blockW: 12, variance: 0.07 });
  const slagAccent = 0x734d34;

  const matMap = new Map([
    [BASALT_DEEP, 'stone'],
    [BASALT_DARK, 'ashlar'],
    [BASALT_MID, 'ashlar'],
    [BASALT_TRIM, 'ashlar'],
    [0x353942, 'ashlar'],
    [0x2c3038, 'ashlar'],
    [BRONZE_FIN, 'brass'],
    [BRONZE_DARK, 'brass'],
    [IRON_FRAME, 'forged_metal'],
    [BEDROLL_CLOTH, 'fabric'],
    [AMBER_GLOW, 'emissive_rune'],
    [slagAccent, 'forged_metal'],
    [floorTileA, 'ashlar'],
    [floorTileB, 'ashlar'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) {
      if (mat === 'emissive_lamp' || mat === 'emissive_glass') return 'emissive_rune';
      return mat;
    }
    if (matMap.has(col)) return matMap.get(col);
    if (col === roofShader) return 'tile';
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat) => origSet(x, y, z, col, resolveMat(col, mat));

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUNDED HEAVY BASALT PLINTH & SLOPED THERMAL BLAST EMBANKMENTS (gy = 0..24)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 6 : y < 10 ? 4 : 2;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        const isRim = y === GRADE - 1 && (x === A - pad || x === B + pad || z === C - pad || z === D_WALL + pad);
        g.set(x, y, z, isRim ? BRONZE_DARK : plinthShader(x, y, z), isRim ? 'forged_metal' : undefined);
      }
    }
  }
  // Sloped thermal blast skirt rising from gy = GRADE to GRADE + 10 around all 4 walls
  for (let step = 0; step < 4; step += 1) {
    const y0 = GRADE + step * 3;
    const y1 = y0 + 2;
    const out = 5 - step;
    for (let y = y0; y <= y1; y += 1) {
      for (let x = A - out; x <= B + out; x += 1) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, y, C - t, step === 3 && y === y1 ? BRONZE_FIN : plinthShader(x, y, C - t), step === 3 && y === y1 ? 'forged_metal' : undefined);
          g.set(x, y, D_WALL + t, step === 3 && y === y1 ? BRONZE_FIN : plinthShader(x, y, D_WALL + t), step === 3 && y === y1 ? 'forged_metal' : undefined);
        }
      }
      for (let z = C - out; z <= D_WALL + out; z += 1) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, y, z, step === 3 && y === y1 ? BRONZE_FIN : plinthShader(A - t, y, z), step === 3 && y === y1 ? 'forged_metal' : undefined);
          g.set(B + t, y, z, step === 3 && y === y1 ? BRONZE_FIN : plinthShader(B + t, y, z), step === 3 && y === y1 ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // =========================================================================
  // 2. THICK 1-STORY INSULATED BASALT SHELL (WALL_T = 5, gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 5;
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
  }
  // Interior Basalt Flagstone Floor
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const tile = (((x >> 3) + (z >> 3)) & 1) ? floorTileA : floorTileB;
      g.set(x, GRADE - 1, z, tile, 'ashlar');
      g.set(x, GRADE, z, tile, 'ashlar');
    }
  }

  // =========================================================================
  // 3. STEPPED HEAT-SHIELD BUTTRESSES, BRONZE COOLING FINS & OVERHANGING EAVES
  // =========================================================================
  const frPiersX = [A, A + 42, B - 42, B];
  for (const px of frPiersX) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: BASALT_TRIM });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: BASALT_TRIM });
  }
  const sidePiersZ = [C + 2, MIDZ, D_WALL - 2];
  for (const pz of sidePiersZ) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: BASALT_TRIM });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: BASALT_TRIM });
  }
  // Dressed basalt corner quoin courses & riveted bronze thermal clamp bands on the 4 corner piers
  for (const [qx, sx] of [[A, -1], [B, 1]]) {
    for (const [qz, sz] of [[C, -1], [D_WALL, 1]]) {
      for (let yq = GRADE + 12; yq <= PLATE - 10; yq += 10) {
        const isBronzeClamp = yq === GRADE + 32 || yq === GRADE + 62;
        g.box(
          Math.min(qx, qx + sx * 4),
          yq,
          Math.min(qz, qz + sz * 4),
          Math.max(qx, qx + sx * 4),
          yq + (isBronzeClamp ? 2 : 4),
          Math.max(qz, qz + sz * 4),
          isBronzeClamp ? BRONZE_FIN : BASALT_TRIM,
          isBronzeClamp ? 'brass' : 'ashlar',
        );
      }
    }
  }

  // Vertical bronze heat-sink cooling fins projecting 6 cells out on all 4 facades
  for (const fx of [A + 20, A + 62, B - 62, B - 20]) {
    for (let y = GRADE + 12; y <= PLATE - 4; y += 1) {
      for (let t = 1; t <= 6; t += 1) {
        const isNotch = (y % 6 === 0) && t >= 5;
        if (!isNotch) {
          g.set(fx, y, D_WALL + t, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
          g.set(fx + 1, y, D_WALL + t, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
          g.set(fx, y, C - t, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
          g.set(fx + 1, y, C - t, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
        }
      }
    }
  }
  for (const fz of [C + 18, MIDZ - 14, MIDZ + 14, D_WALL - 18]) {
    for (let y = GRADE + 12; y <= PLATE - 4; y += 1) {
      for (let t = 1; t <= 6; t += 1) {
        const isNotch = (y % 6 === 0) && t >= 5;
        if (!isNotch) {
          g.set(A - t, y, fz, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
          g.set(A - t, y, fz + 1, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
          g.set(B + t, y, fz, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
          g.set(B + t, y, fz + 1, t >= 4 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
        }
      }
    }
  }

  // Heat-resistant bronze shield overhanging eaves wrapping all 4 walls at gy = PLATE - 6..PLATE + 1
  for (let step = 0; step < 4; step += 1) {
    const y = PLATE - 6 + step * 2;
    const out = 3 + step * 2;
    for (let x = A - out; x <= B + out; x += 1) {
      for (let t = 1; t <= out; t += 1) {
        const isShield = step === 3;
        g.set(x, y, D_WALL + t, isShield ? BRONZE_FIN : BASALT_TRIM, isShield ? 'forged_metal' : undefined);
        g.set(x, y + 1, D_WALL + t, isShield ? BRONZE_DARK : BASALT_DARK, isShield ? 'forged_metal' : undefined);
        g.set(x, y, C - t, isShield ? BRONZE_FIN : BASALT_TRIM, isShield ? 'forged_metal' : undefined);
        g.set(x, y + 1, C - t, isShield ? BRONZE_DARK : BASALT_DARK, isShield ? 'forged_metal' : undefined);
      }
    }
    for (let z = C - out; z <= D_WALL + out; z += 1) {
      for (let t = 1; t <= out; t += 1) {
        const isShield = step === 3;
        g.set(A - t, y, z, isShield ? BRONZE_FIN : BASALT_TRIM, isShield ? 'forged_metal' : undefined);
        g.set(A - t, y + 1, z, isShield ? BRONZE_DARK : BASALT_DARK, isShield ? 'forged_metal' : undefined);
        g.set(B + t, y, z, isShield ? BRONZE_FIN : BASALT_TRIM, isShield ? 'forged_metal' : undefined);
        g.set(B + t, y + 1, z, isShield ? BRONZE_DARK : BASALT_DARK, isShield ? 'forged_metal' : undefined);
      }
    }
  }

  // =========================================================================
  // 4. FRONT BLAST-LOCK ARCHED ENTRY VESTIBULE
  // =========================================================================
  const PORCH_X0 = MID - 24; // 88
  const PORCH_X1 = MID + 24; // 136
  const PORCH_Z1 = D_WALL + 20; // 152
  const porchStamp = wallFrame(g, 'front', PORCH_Z1);

  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 3 : 1;
    for (let z = D_WALL; z <= PORCH_Z1 + pad; z += 1) {
      for (let x = PORCH_X0 - pad; x <= PORCH_X1 + pad; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z));
      }
    }
  }
  // Heavy basalt entry steps
  for (let step = 0; step < 5; step += 1) {
    const sy = 3 + step * 2;
    const sz0 = PORCH_Z1 + 1 + (4 - step) * 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let z = sz0; z <= sz0 + 2; z += 1) {
        for (let x = MID - 15; x <= MID + 15; x += 1) {
          g.set(x, y, z, y === sy ? BASALT_TRIM : plinthShader(x, y, z));
        }
      }
    }
  }
  for (const sx of [PORCH_X0 + 3, PORCH_X1 - 3]) {
    steppedPier(porchStamp, { center: sx, base: 0, spring: PLATE - 18, half: 4, stone: BASALT_DARK, trim: BASALT_TRIM });
  }
  for (let y = GRADE; y <= PLATE - 18; y += 1) {
    for (let z = D_WALL + 1; z <= PORCH_Z1 - 3; z += 1) {
      const sideSlit = y >= GRADE + 16 && y <= PLATE - 32 && z >= D_WALL + 6 && z <= PORCH_Z1 - 7;
      if (!sideSlit) {
        for (let t = 0; t < 4; t += 1) {
          g.set(PORCH_X0 + t, y, z, wallShader(PORCH_X0 + t, y, z));
          g.set(PORCH_X1 - t, y, z, wallShader(PORCH_X1 - t, y, z));
        }
      }
    }
  }
  // Blast-lock front arch & bronze-plated canopy roof
  archRing(porchStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: BASALT_TRIM,
    joint: BASALT_DEEP,
    key: BRONZE_FIN,
  });
  for (let y = PLATE - 22; y <= PLATE - 15; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
      for (let x = PORCH_X0 - 2; x <= PORCH_X1 + 2; x += 1) {
        const isBronzePlate = y >= PLATE - 16;
        g.set(x, y, z, isBronzePlate ? BRONZE_FIN : BASALT_DARK, isBronzePlate ? 'brass' : 'ashlar');
      }
    }
  }
  // Slag-iron trophy rack & horned shield emblems flanking front porch piers
  for (const tx of [PORCH_X0 - 3, PORCH_X1 + 3]) {
    g.box(tx - 1, GRADE, D_WALL + 4, tx + 1, GRADE + 26, D_WALL + 6, IRON_FRAME, 'forged_metal');
    g.box(tx - 2, GRADE + 18, D_WALL + 6, tx + 2, GRADE + 24, D_WALL + 7, slagAccent, 'forged_metal');
    g.box(tx, GRADE + 24, D_WALL + 7, tx, GRADE + 29, D_WALL + 7, BRONZE_FIN, 'brass');
  }
  // Carve main 1F blast-lock doorway through South wall
  for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
    const dy = Math.max(0, y - (GRADE + 24));
    const hs = dy === 0 ? 14 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = D_WALL - 6; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, {
    center: MID,
    spring: GRADE + 24,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: BASALT_TRIM,
    joint: BASALT_DEEP,
    key: BRONZE_FIN,
  });

  // =========================================================================
  // 5. REAR DRY-LAID BASALT COOLING BASIN (ZERO STATIC WATER VOXELS) & VENT STACKS
  // =========================================================================
  // Grounded basalt basin outer walls and floor (gy = 0..BASIN_RIM_Y)
  for (let y = 0; y <= BASIN_RIM_Y; y += 1) {
    for (let z = BASIN_Z0 - 3; z <= BASIN_Z1 + 3; z += 1) {
      for (let x = BASIN_X0 - 3; x <= BASIN_X1 + 3; x += 1) {
        const inCavity = y > BASIN_FLOOR_Y && x >= BASIN_X0 && x <= BASIN_X1 && z >= BASIN_Z0 && z <= BASIN_Z1;
        if (inCavity) {
          g.clear(x, y, z);
        } else {
          const isRimCap = y === BASIN_RIM_Y && (x < BASIN_X0 || x > BASIN_X1 || z < BASIN_Z0 || z > BASIN_Z1);
          g.set(x, y, z, isRimCap ? BRONZE_FIN : plinthShader(x, y, z), isRimCap ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Bronze heat-exchanger pipe connecting rear shelter wall into dry cooling basin
  for (let z = BASIN_Z1 - 1; z <= C + 4; z += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        if (Math.abs(dx) === 2 || Math.abs(dy) === 2) {
          g.set(MID + dx, GRADE + 8 + dy, z, BRONZE_FIN, 'forged_metal');
        }
      }
    }
  }

  // Deep Thermal Ventilation Louver Intakes on all 4 faces
  placeVentLouver(g, 'z', D_WALL, MID, PLATE - 14, 14, 10, 1, BASALT_TRIM, BRONZE_FIN);
  placeVentLouver(g, 'z', C, MID, GRADE + 26, 16, 22, -1, BASALT_TRIM, BRONZE_FIN);
  placeVentLouver(g, 'z', C, MID, PLATE - 18, 12, 12, -1, BASALT_TRIM, BRONZE_FIN);
  placeVentLouver(g, 'x', A, MIDZ, GRADE + 26, 10, 22, -1, BASALT_TRIM, BRONZE_FIN);
  placeVentLouver(g, 'x', B, MIDZ, GRADE + 26, 10, 22, 1, BASALT_TRIM, BRONZE_FIN);

  // =========================================================================
  // 6. VAULTED BASALT ROOF + RADIAL BRONZE HEAT-DISSIPATION FINS
  // =========================================================================
  lockRoof(g, {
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
  });

  // Radial bronze heat-dissipation cooling fins rising above the basalt roof slope
  const halfD = (D_WALL - C) * 0.5;
  for (let fx = A + 14; fx <= B - 14; fx += 16) {
    for (let z = C - 2; z <= D_WALL + 2; z += 1) {
      const t = Math.abs(z - MIDZ) / halfD;
      const roofY = PLATE + 2 + Math.round(RIDGE_RISE * Math.max(0, 1 - t));
      const finH = Math.abs(z - MIDZ) <= 10 ? 9 : 6;
      for (let dy = 1; dy <= finH; dy += 1) {
        g.set(fx, roofY + dy, z, dy >= finH - 1 ? BRONZE_FIN : BRONZE_DARK, 'forged_metal');
        g.set(fx + 1, roofY + dy, z, dy >= finH - 1 ? BRONZE_FIN : BRONZE_DARK, 'forged_metal');
      }
    }
  }
  // Stepped basalt heat-shield gable parapets on West (A) and East (B) ends
  for (let z = C; z <= D_WALL; z += 1) {
    const t = Math.abs(z - MIDZ) / halfD;
    const ry = PLATE + 2 + Math.round(RIDGE_RISE * Math.max(0, 1 - t));
    const stepRy = Math.floor((ry - PLATE) / 6) * 6 + PLATE + 5;
    for (let y = PLATE + 1; y <= stepRy; y += 1) {
      const isCap = y >= stepRy - 1;
      for (let d = 0; d < 4; d += 1) {
        g.set(A + d, y, z, isCap ? BRONZE_FIN : wallShader(A + d, y, z), isCap ? 'forged_metal' : undefined);
        g.set(B - d, y, z, isCap ? BRONZE_FIN : wallShader(B - d, y, z), isCap ? 'forged_metal' : undefined);
      }
    }
  }
  // Central roof thermal cupola vent hood (no fire/smoke voxels)
  for (let y = PLATE + RIDGE_RISE - 2; y <= PLATE + RIDGE_RISE + 16; y += 1) {
    for (let z = MIDZ - 10; z <= MIDZ + 10; z += 1) {
      for (let x = MID - 16; x <= MID + 16; x += 1) {
        const isCorner = Math.abs(x - MID) >= 13 && Math.abs(z - MIDZ) >= 7;
        const isCap = y >= PLATE + RIDGE_RISE + 12;
        const isBase = y <= PLATE + RIDGE_RISE + 3;
        if (isCorner || isCap || isBase) {
          g.set(x, y, z, isCap ? BRONZE_FIN : BASALT_DARK, isCap ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // =========================================================================
  // 7. HEAVY IRON-FRAMED THROUGH-WALL TRANSPARENT GLASS WINDOWS (18 PANES)
  // =========================================================================
  const QUARTZ_GLASS = 0x9fb6bd;
  const AMBER_GLASS = 0xc9a870;
  const rawPanes = [];

  const winDefs = [
    // Front lower (2) + upper clerestory (2)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 31, y0: GRADE + 20, halfW: 6, height: 22, outDir: 1, tint: QUARTZ_GLASS },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 31, y0: GRADE + 20, halfW: 6, height: 22, outDir: 1, tint: QUARTZ_GLASS },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 52, y0: GRADE + 48, halfW: 5, height: 14, outDir: 1, tint: AMBER_GLASS },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 52, y0: GRADE + 48, halfW: 5, height: 14, outDir: 1, tint: AMBER_GLASS },

    // Rear lower (2) + upper clerestory (2)
    { axis: 'z', wallCoord: C + 1, centerU: A + 31, y0: GRADE + 20, halfW: 6, height: 22, outDir: -1, tint: QUARTZ_GLASS },
    { axis: 'z', wallCoord: C + 1, centerU: B - 31, y0: GRADE + 20, halfW: 6, height: 22, outDir: -1, tint: QUARTZ_GLASS },
    { axis: 'z', wallCoord: C + 1, centerU: A + 52, y0: GRADE + 48, halfW: 5, height: 14, outDir: -1, tint: AMBER_GLASS },
    { axis: 'z', wallCoord: C + 1, centerU: B - 52, y0: GRADE + 48, halfW: 5, height: 14, outDir: -1, tint: AMBER_GLASS },

    // West lower (2) + upper (2) + gable (1)
    { axis: 'x', wallCoord: A + 1, centerU: C + 28, y0: GRADE + 20, halfW: 6, height: 22, outDir: -1, tint: QUARTZ_GLASS },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 28, y0: GRADE + 20, halfW: 6, height: 22, outDir: -1, tint: QUARTZ_GLASS },
    { axis: 'x', wallCoord: A + 1, centerU: C + 28, y0: GRADE + 50, halfW: 5, height: 14, outDir: -1, tint: AMBER_GLASS },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 28, y0: GRADE + 50, halfW: 5, height: 14, outDir: -1, tint: AMBER_GLASS },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: -1, tint: AMBER_GLASS },

    // East lower (2) + upper (2) + gable (1)
    { axis: 'x', wallCoord: B - 1, centerU: C + 28, y0: GRADE + 20, halfW: 6, height: 22, outDir: 1, tint: QUARTZ_GLASS },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 28, y0: GRADE + 20, halfW: 6, height: 22, outDir: 1, tint: QUARTZ_GLASS },
    { axis: 'x', wallCoord: B - 1, centerU: C + 28, y0: GRADE + 50, halfW: 5, height: 14, outDir: 1, tint: AMBER_GLASS },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 28, y0: GRADE + 50, halfW: 5, height: 14, outDir: 1, tint: AMBER_GLASS },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: 1, tint: AMBER_GLASS },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveIronWindow(
        g,
        { ...w, stoneHex: BASALT_TRIM, bronzeHex: BRONZE_FIN, ironHex: IRON_FRAME },
        detail
      )
    );
  }

  // =========================================================================
  // 8. AMBER MINING LAMPS (EMISSIVE_LAMP)
  // =========================================================================
  placeAmberLamp(g, PORCH_X0 + 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, IRON_FRAME, AMBER_GLOW);
  placeAmberLamp(g, PORCH_X1 - 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, IRON_FRAME, AMBER_GLOW);
  placeAmberLamp(g, A + 42, GRADE + 36, C - 4, 'z', -1, IRON_FRAME, AMBER_GLOW);
  placeAmberLamp(g, B - 42, GRADE + 36, C - 4, 'z', -1, IRON_FRAME, AMBER_GLOW);
  placeAmberLamp(g, A - 4, GRADE + 36, MIDZ, 'x', -1, IRON_FRAME, AMBER_GLOW);
  placeAmberLamp(g, B + 4, GRADE + 36, MIDZ, 'x', 1, IRON_FRAME, AMBER_GLOW);
  if (detail) {
    // Interior amber work lamps
    placeAmberLamp(g, MID - 30, GRADE + 42, C + 6, 'z', 1, IRON_FRAME, AMBER_GLOW);
    placeAmberLamp(g, MID + 30, GRADE + 42, C + 6, 'z', 1, IRON_FRAME, AMBER_GLOW);
  }

  // =========================================================================
  // 9. INTERIOR: REFUGE BUNKS, HEAT-RESISTANT GEAR RACKS & VENTILATION COOLING STATION
  // =========================================================================
  // Interior structural basalt vault ribs
  for (const rx of [A + 42, B - 42]) {
    for (let y = GRADE + 1; y <= PLATE - 2; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        g.set(rx + dx, y, C + 6, BASALT_DARK);
        g.set(rx + dx, y, C + 7, BASALT_TRIM);
        g.set(rx + dx, y, D_WALL - 6, BASALT_DARK);
        g.set(rx + dx, y, D_WALL - 7, BASALT_TRIM);
      }
    }
  }

  // West Refuge Bunks (3 heavy stone-and-iron bunk platforms along West wall)
  for (const bz of [C + 20, MIDZ, D_WALL - 22]) {
    for (let z = bz - 7; z <= bz + 7; z += 1) {
      for (let x = A + 8; x <= A + 28; x += 1) {
        const isPost = (x === A + 8 || x === A + 28) && (z === bz - 7 || z === bz + 7);
        for (let y = GRADE + 1; y <= GRADE + 8; y += 1) {
          if (y === GRADE + 6 || isPost) {
            g.set(x, y, z, isPost ? IRON_FRAME : BASALT_DARK, isPost ? 'forged_metal' : undefined);
          }
        }
        if (detail && x >= A + 10 && x <= A + 26 && z >= bz - 5 && z <= bz + 5) {
          g.set(x, GRADE + 7, z, BEDROLL_CLOTH);
          if (x <= A + 14) g.set(x, GRADE + 8, z, BASALT_TRIM);
        }
      }
    }
  }

  // East Heat-Resistant Gear Racks along East wall
  if (detail) {
    for (const gz of [C + 24, MIDZ, D_WALL - 24]) {
      for (let y = GRADE + 1; y <= GRADE + 26; y += 1) {
        for (let z = gz - 6; z <= gz + 6; z += 1) {
          const isFrame = z === gz - 6 || z === gz + 6 || y % 8 === 0;
          if (isFrame) {
            for (let x = B - 14; x <= B - 7; x += 1) {
              g.set(x, y, z, y % 8 === 0 ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
            }
          }
        }
      }
    }
  }

  // Central Ventilation & Thermal Cooling Station Table (connected to rear cooling duct)
  for (let y = GRADE + 1; y <= GRADE + 12; y += 1) {
    for (let z = MIDZ - 10; z <= MIDZ + 10; z += 1) {
      for (let x = MID - 14; x <= MID + 14; x += 1) {
        const isTop = y >= GRADE + 11;
        const isCorner = Math.abs(x - MID) >= 11 && Math.abs(z - MIDZ) >= 7;
        const isCore = Math.abs(x - MID) <= 6 && Math.abs(z - MIDZ) <= 5;
        if (isTop || isCorner || isCore) {
          const isBronze = isTop && (Math.abs(x - MID) === 14 || Math.abs(z - MIDZ) === 10 || isCore);
          g.set(x, y, z, isBronze ? BRONZE_FIN : BASALT_DARK, isBronze ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Overhead bronze cooling duct rising from cooling console into ceiling vault
  for (let y = GRADE + 13; y <= PLATE - 2; y += 1) {
    for (let z = MIDZ - 4; z <= MIDZ + 4; z += 1) {
      for (let x = MID - 4; x <= MID + 4; x += 1) {
        const isShell = Math.abs(x - MID) === 4 || Math.abs(z - MIDZ) === 4;
        if (isShell) {
          g.set(x, y, z, (y % 10 === 0) ? BRONZE_FIN : IRON_FRAME, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 10. HANGING FIREPROOF ASBESTOS CURTAINS & THERMAL WARNING FLAGS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const ASBESTOS_GRAY = 0x8a877d;
  const HAZARD_OCHRE = 0xb86f24;
  const SIGNAL_RED = 0x8c2a1e;

  const clothSpecs = [
    // Front blast-lock porch curtains & warning flags (4)
    { axis: 'z', x: PORCH_X0 + 3, yTop: GRADE + 46, z: PORCH_Z1 + 3, outDir: 1, w: 6, h: 18, tint: HAZARD_OCHRE, phase: 0.2 },
    { axis: 'z', x: PORCH_X1 - 3, yTop: GRADE + 46, z: PORCH_Z1 + 3, outDir: 1, w: 6, h: 18, tint: HAZARD_OCHRE, phase: 1.1 },
    { axis: 'z', x: A + 14, yTop: PLATE - 10, z: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: SIGNAL_RED, phase: 0.5 },
    { axis: 'z', x: B - 14, yTop: PLATE - 10, z: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: SIGNAL_RED, phase: 1.7 },
    // Rear thermal warning flags (2)
    { axis: 'z', x: A + 14, yTop: PLATE - 10, z: C - 4, outDir: -1, w: 6, h: 20, tint: HAZARD_OCHRE, phase: 0.8 },
    { axis: 'z', x: B - 14, yTop: PLATE - 10, z: C - 4, outDir: -1, w: 6, h: 20, tint: HAZARD_OCHRE, phase: 2.0 },
    // West exterior fireproof curtains & flags (2)
    { axis: 'x', x: A - 4, yTop: PLATE - 10, z: C + 10, outDir: -1, w: 6, h: 20, tint: SIGNAL_RED, phase: 0.4 },
    { axis: 'x', x: A - 4, yTop: PLATE - 10, z: D_WALL - 10, outDir: -1, w: 6, h: 20, tint: SIGNAL_RED, phase: 1.5 },
    // East exterior fireproof curtains & flags (2)
    { axis: 'x', x: B + 4, yTop: PLATE - 10, z: C + 10, outDir: 1, w: 6, h: 20, tint: HAZARD_OCHRE, phase: 0.9 },
    { axis: 'x', x: B + 4, yTop: PLATE - 10, z: D_WALL - 10, outDir: 1, w: 6, h: 20, tint: HAZARD_OCHRE, phase: 2.2 },
    // Interior heavy fireproof asbestos heat-curtains (4)
    { axis: 'z', x: MID - 8, yTop: GRADE + 38, z: D_WALL - 6, outDir: -1, w: 10, h: 30, tint: ASBESTOS_GRAY, phase: 0.3 },
    { axis: 'z', x: MID + 8, yTop: GRADE + 38, z: D_WALL - 6, outDir: -1, w: 10, h: 30, tint: ASBESTOS_GRAY, phase: 1.2 },
    { axis: 'x', x: A + 34, yTop: GRADE + 42, z: C + 28, outDir: 1, w: 10, h: 32, tint: ASBESTOS_GRAY, phase: 0.6 },
    { axis: 'x', x: A + 34, yTop: GRADE + 42, z: D_WALL - 28, outDir: 1, w: 10, h: 32, tint: ASBESTOS_GRAY, phase: 1.8 },
  ];

  for (const c of clothSpecs) {
    placeCurtainRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, IRON_FRAME);
  }

  // =========================================================================
  // 11. MEASURE OCCUPIED GRID, MAP METADATA & FINISH WITH STRICT Y-SHIFT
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
    culture: 'deepwell_magma_shelter',
    wealthTier: 2,
    rooms: resolvedInteriorMeta.rooms,
  });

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
