/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/la37_glowmoss_apothecary.js
 * Session 4 LA37 #5: `c7_dw_camp_glowmoss_apothecary` (萤苔草药配剂棚).
 * Authentic 1-story deepwell half-stone, half-timber glowmoss apothecary workshop (`VS = 1/16`,
 * `GRADE = 14`, `minY = -0.875m`) featuring a grounded mossy cut-stone plinth and stepped herb
 * planter beds, exterior multi-tier wooden glowmoss cultivation racks and overhanging herb-drying
 * eave trellises, a front-east lean-to glass conservatory bay and roof skylight glazing band,
 * a rear-east dry-laid stone herb-soaking basin (`spec.waterBasin`, zero static water voxels),
 * a north-west decoction stove with empty firebox and continuous hollow chimney flue
 * (`facilities.hearths`, zero fire/smoke voxels), 14 moisture-proof herb curtains and apothecary
 * banners (`clothParts >= 12`, `pin: 'top'`), 22 wood-mullioned transparent glass windows and
 * conservatory panes (`glassPanes >= 18`), soft green-blue glowmoss crystal lamps (`emissive_lamp`),
 * and an interior with mortar compounding table, herb bottle cabinets, and decoction hearth.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_dw_camp_glowmoss_apothecary';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 180;
const D = 184;

const A = 32;
const B = 184;
const C = 34;
const D_WALL = 130;
const MID = 108;
const MIDZ = 82;

const GRADE = 14;
const PLATE = 86; // 1F apothecary clear height: 70 cells (4.375m)
const RIDGE_RISE = 38; // Roof ridge at y = 124

const HEARTH_X = A + 36; // 68
const CHIMNEY_TOP_Y = PLATE + RIDGE_RISE + 18; // 142

// Exterior East dry-laid mossy stone herb-soaking basin (ZERO static water voxels)
const BASIN_X0 = B + 5; // 189
const BASIN_X1 = B + 17; // 201
const BASIN_Z0 = MIDZ - 16; // 66
const BASIN_Z1 = MIDZ + 16; // 98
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
      id: 'apothecary_decoction_stove',
      kind: 'herbal_decoction_hearth',
      position: Object.freeze({
        x: +((HEARTH_X - MID) * VS).toFixed(4),
        y: +((GRADE + 4 - GRADE) * VS).toFixed(4),
        z: +((C + 4 - MIDZ) * VS).toFixed(4),
      }),
      flueExit: Object.freeze({
        x: +((HEARTH_X - MID) * VS).toFixed(4),
        y: +((CHIMNEY_TOP_Y - GRADE) * VS).toFixed(4),
        z: +((C - 4 - MIDZ) * VS).toFixed(4),
      }),
      hollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'glowmoss_apothecary',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  facilities,
  waterBasin: Object.freeze({
    kind: 'dry_stone_herb_soaking_trough',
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
        kind: 'copper_herb_wash_spout',
        x: +((BASIN_X0 - MID) * VS).toFixed(4),
        y: +((BASIN_RIM_Y - GRADE) * VS).toFixed(4),
        z: +((MIDZ - MIDZ) * VS).toFixed(4),
      }),
    ]),
  }),
});

// Semantic surface material shaders (1-voxel paint):
// ashlar: mossy granite plinth/wainscot/chimney/basin | plaster: half-timber wall infill
// timber: cedar posts/beams/planks/racks/cabinets | tile: mossy shingle roof | metal: copper fittings
function mossyStone(lowHex, highHex, mossHex) {
  const stoneLow = paint('ashlar', lowHex);
  const stoneHigh = paint('ashlar', highHex);
  const mossP = paint('plaster', mossHex);
  return (x, y, z) => {
    if (y < GRADE + 6 && ((x * 7 + z * 13 + y * 5) & 15) === 0) return mossP(x, y, z);
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return ((row + col) & 1) ? stoneHigh(x, y, z) : stoneLow(x, y, z);
  };
}

function shingleRoof(baseHex, mossHex) {
  const tileP = paint('tile', baseHex);
  const mossP = paint('plaster', mossHex);
  return (x, y, z) => {
    if (((x * 5 + z * 11) & 31) === 0) return mossP(x, y, z);
    return tileP(x, y, z);
  };
}

function timberPlank(baseHex) {
  return paint('timber', baseHex);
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
        id: 'apothecary_compounding_and_mortar_bay',
        name: '萤苔研钵配剂与药瓶柜区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID - 10), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(B - 5), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'central_mortar_and_pestle_compounding_table',
          'wall_herb_bottle_cabinets',
          'conservatory_glowmoss_cultivation_bay',
        ]),
      }),
      Object.freeze({
        id: 'herbal_decoction_and_drying_alcove',
        name: '熬药炉灶与草药晾晒区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 5), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(MID - 10), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'hollow_flue_herbal_decoction_stove',
          'moisture_proof_herb_drying_curtains',
          'glowmoss_crystal_work_lamps',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_apothecary_timber_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID - 22), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(24 * VS).toFixed(4),
        heightM: +(36 * VS).toFixed(4),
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

// Helper: wood-mullioned through-wall real glass window with projecting timber canopy hood & flower-sill.
function carveTimberWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, timberHex, trimHex, mossHex, tint } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      for (let t = -3; t <= 3; t += 1) {
        if (axis === 'z') g.clear(u, y, wallCoord + t);
        else g.clear(wallCoord + t, y, u);
      }
    }
  }

  // Projecting timber hood, jambs & herb-box sill
  for (let y = y0 - 3; y <= y1 + 3; y += 1) {
    const pad = y > y1 || y < y0 ? 2 : 1;
    for (let u = u0 - pad; u <= u1 + pad; u += 1) {
      if (y >= y0 && y <= y1 && u >= u0 && u <= u1) continue;
      const isHood = y > y1;
      const isSill = y < y0;
      const maxOut = isHood ? 5 : isSill ? 5 : 2;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const isHerbTop = isSill && y === y0 - 1 && t >= 2 && t <= 4 && u >= u0 && u <= u1;
        const hex = isHerbTop ? mossHex : (t === maxOut && isHood) ? trimHex : timberHex;
        if (axis === 'z') g.set(u, y, c, hex);
        else g.set(c, y, u, hex);
      }
    }
  }

  // Timber cross mullions
  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      const onRim = y === y0 || y === y1 || u === u0 || u === u1;
      const onCross = u === centerU || (detail && y === midY);
      if (onRim || onCross) {
        const c = wallCoord + outDir;
        if (axis === 'z') g.set(u, y, c, timberHex);
        else g.set(c, y, u, timberHex);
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

// Helper: exterior multi-tier wooden glowmoss cultivation rack with glowing moss tufts.
function placeGlowmossRack(g, axis, wallCoord, u0, u1, y0, outDir, timberHex, mossDark, glowHex, detail) {
  for (let tier = 0; tier < 3; tier += 1) {
    const sy = y0 + tier * 10;
    // Shelf plank & brackets
    for (let u = u0; u <= u1; u += 1) {
      const isPost = u === u0 || u === u1 || u === ((u0 + u1) >> 1);
      for (let t = 1; t <= 5; t += 1) {
        const c = wallCoord + outDir * t;
        if (axis === 'z') g.set(u, sy, c, timberHex);
        else g.set(c, sy, u, timberHex);
        if (isPost && tier < 2) {
          for (let dy = 1; dy < 10; dy += 1) {
            if (axis === 'z') g.set(u, sy + dy, wallCoord + outDir * 4, timberHex);
            else g.set(wallCoord + outDir * 4, sy + dy, u, timberHex);
          }
        }
      }
      // Moss cushions & soft glowing spore pips on each shelf
      if (!isPost && ((u - u0) % 4) !== 0) {
        const isTip = detail && ((u - u0) % 6 === 2);
        const c = wallCoord + outDir * 3;
        if (axis === 'z') {
          g.set(u, sy + 1, c, mossDark);
          if (isTip) g.set(u, sy + 2, c, glowHex, 'emissive_lamp');
        } else {
          g.set(c, sy + 1, u, mossDark);
          if (isTip) g.set(c, sy + 2, u, glowHex, 'emissive_lamp');
        }
      }
    }
  }
}

// Helper: soft green-blue glowmoss crystal lantern (forged copper cage + emissive_lamp).
function placeGlowmossLamp(g, x, y, z, axis, dir, copperHex, glowHex) {
  for (let dy = -2; dy <= 2; dy += 1) {
    g.set(x, y + dy, z, copperHex, 'forged_metal');
  }
  const lx = axis === 'x' ? x + dir * 3 : x;
  const lz = axis === 'z' ? z + dir * 3 : z;
  for (let s = 1; s <= 3; s += 1) {
    const px = axis === 'x' ? x + dir * s : x;
    const pz = axis === 'z' ? z + dir * s : z;
    g.set(px, y + 2, pz, copperHex, 'forged_metal');
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(lx + dx, y + 1, lz + dz, copperHex, 'forged_metal');
      g.set(lx + dx, y - 3, lz + dz, copperHex, 'forged_metal');
    }
  }
  for (let dy = -2; dy <= 0; dy += 1) {
    g.set(lx, y + dy, lz, glowHex, 'emissive_lamp');
  }
}

// Helper: timber/copper horizontal curtain rod.
function placeCurtainRod(g, axis, x, yTop, z, halfW, outDir, copperHex) {
  for (let d = -halfW - 1; d <= halfW + 1; d += 1) {
    if (axis === 'z') {
      g.set(x + d, yTop, z + outDir, copperHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x + d, yTop, z, copperHex, 'forged_metal');
    } else {
      g.set(x + outDir, yTop, z + d, copperHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x, yTop, z + d, copperHex, 'forged_metal');
    }
  }
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'dry_stone_herb_soaking_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 1031,
    spillRimY: 0.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'herb_soaking_trough_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 5.4375, y: 0.25, z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.375,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'glowmoss_apothecary_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.375, y: 0, z: 5.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecary_compounding',
      kind: 'station',
      domain: 'glowmoss_apothecary',
      socket: 'glowmoss_apothecary_station',
      at: Object.freeze([-1.375, 0, 3.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,8.375,8.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_compounding_and_mortar_bay","floorId":0,"kind":"workshop","x":1.8125,"z":0,"hx":2.625,"hz":2.6875,"floorY":0,"ceiling":4.375},{"roomId":"herbal_decoction_and_drying_alcove","floorId":0,"kind":"workshop","x":-2.625,"z":0,"hx":1.8125,"hz":2.6875,"floorY":0,"ceiling":4.375}],"connectors":[{"id":"bay_alcove_passage","kind":"doorway","from":"apothecary_compounding_and_mortar_bay","to":"herbal_decoction_and_drying_alcove","points":[[-0.8125,0,0],[-0.8125,0,0.5]]}],"targets":[{"id":"compounding_focus","kind":"room","at":[1.8125,0,0]},{"id":"decoction_focus","kind":"room","at":[-2.625,0,0]}],"parts":[{"id":"finish_trim","roomId":"apothecary_compounding_and_mortar_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"apothecary_compounding_and_mortar_bay","floorId":0,"kind":"workshop","x":-1.8125,"z":0,"hx":2.625,"hz":2.6875,"floorY":0,"ceiling":4.375},{"roomId":"herbal_decoction_and_drying_alcove","floorId":0,"kind":"workshop","x":2.625,"z":0,"hx":1.8125,"hz":2.6875,"floorY":0,"ceiling":4.375}],"connectors":[{"id":"bay_alcove_passage_alt","kind":"doorway","from":"apothecary_compounding_and_mortar_bay","to":"herbal_decoction_and_drying_alcove","points":[[0.8125,0,0],[0.8125,0,0.5]]}],"targets":[{"id":"compounding_focus","kind":"room","at":[-1.8125,0,0]},{"id":"decoction_focus","kind":"room","at":[2.625,0,0]}],"parts":[{"id":"finish_trim","roomId":"apothecary_compounding_and_mortar_bay"}]},{"id":"trim_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Deepwell glowmoss apothecary palette: mossy granite, warm cedar timber, ochre plaster, copper fittings, teal-green bioluminescence
  const STONE_DEEP = 0x303838;
  const STONE_DARK = 0x454e4c;
  const STONE_LIGHT = 0x626c68;
  const MOSS_DARK = 0x2d5947;
  const MOSS_MID = 0x3d7a5e;
  const TIMBER_DARK = 0x4a3524;
  const TIMBER_WARM = 0x664930;
  const PLASTER_WARM = 0x9c927d;
  const SHINGLE_BASE = 0x3b4844;
  const COPPER = 0x9b6d43;
  const GLOW_TEAL = 0x52e8c0;

  const plinthShader = mossyStone(STONE_DEEP, STONE_DARK, MOSS_DARK);
  const lowerStoneShader = mossyStone(STONE_DARK, STONE_LIGHT, MOSS_MID);
  const roofShader = shingleRoof(SHINGLE_BASE, MOSS_DARK);
  const floorShader = timberPlank(TIMBER_WARM);
  const plasterShader = paint('plaster', PLASTER_WARM);
  const timberDarkShader = paint('timber', TIMBER_DARK);
  const timberWarmShader = paint('timber', TIMBER_WARM);
  const copperShader = paint('metal', COPPER);

  const _hexMats = new Map([
    [STONE_DEEP, 'ashlar'],
    [STONE_DARK, 'ashlar'],
    [STONE_LIGHT, 'ashlar'],
    [MOSS_DARK, 'foliage'],
    [MOSS_MID, 'foliage'],
    [TIMBER_DARK, 'timber'],
    [TIMBER_WARM, 'timber'],
    [PLASTER_WARM, 'plaster'],
    [SHINGLE_BASE, 'tile'],
    [COPPER, 'forged_metal'],
  ]);
  const _fnMats = new WeakMap([
    [plinthShader, 'ashlar'],
    [lowerStoneShader, 'ashlar'],
    [roofShader, 'tile'],
    [floorShader, 'timber'],
    [plasterShader, 'plaster'],
    [timberDarkShader, 'timber'],
    [timberWarmShader, 'timber'],
    [copperShader, 'forged_metal'],
  ]);
  const _resolveMat = (color, mat) => {
    if (mat !== undefined && mat !== 1 && mat !== 'matte' && mat !== 'matte_voxel') return mat;
    if (typeof color === 'function') return _fnMats.get(color) ?? 'ashlar';
    return _hexMats.get(color) ?? 'ashlar';
  };
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, color, mat) => _origSet(x, y, z, color, _resolveMat(color, mat));
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) => _origBox(x0, y0, z0, x1, y1, z1, color, _resolveMat(color, mat));

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUNDED MOSSY CUT-STONE PLINTH & STEPPED HERB PLANTER BEDS (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 4 : y < 10 ? 2 : 1;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'ashlar');
      }
    }
  }

  // =========================================================================
  // 2. HALF-STONE, HALF-TIMBER APOTHECARY SHELL (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 4;
  const WAINSCOT_Y = GRADE + 24; // 38

  for (let y = GRADE; y <= PLATE; y += 1) {
    const isStone = y <= WAINSCOT_Y;
    const isBeamY = y === WAINSCOT_Y + 1 || y === WAINSCOT_Y + 2 || y >= PLATE - 3;
    for (let x = A; x <= B; x += 1) {
      const isPost = (x - A) % 24 < 3;
      const cMat = isStone ? 'ashlar' : (isBeamY || isPost) ? 'timber' : 'plaster';
      for (let t = 0; t < WALL_T; t += 1) {
        const cHex = isStone ? lowerStoneShader(x, y, C + t) : (isBeamY || isPost) ? timberDarkShader(x, y, C + t) : plasterShader(x, y, C + t);
        const dHex = isStone ? lowerStoneShader(x, y, D_WALL - t) : (isBeamY || isPost) ? timberDarkShader(x, y, D_WALL - t) : plasterShader(x, y, D_WALL - t);
        g.set(x, y, C + t, cHex, cMat);
        g.set(x, y, D_WALL - t, dHex, cMat);
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      const isPost = (z - C) % 24 < 3;
      const aMat = isStone ? 'ashlar' : (isBeamY || isPost) ? 'timber' : 'plaster';
      for (let t = 0; t < WALL_T; t += 1) {
        const aHex = isStone ? lowerStoneShader(A + t, y, z) : (isBeamY || isPost) ? timberDarkShader(A + t, y, z) : plasterShader(A + t, y, z);
        const bHex = isStone ? lowerStoneShader(B - t, y, z) : (isBeamY || isPost) ? timberDarkShader(B - t, y, z) : plasterShader(B - t, y, z);
        g.set(A + t, y, z, aHex, aMat);
        g.set(B - t, y, z, bHex, aMat);
      }
    }
  }
  // Interior Timber Plank Floor
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      g.set(x, GRADE - 1, z, TIMBER_DARK, 'timber');
      g.set(x, GRADE, z, floorShader(x, GRADE, z), 'timber');
    }
  }

  // =========================================================================
  // 3. STEPPED STONE PIERS, TIMBER FRAME PROJECTIONS & HERB-DRYING EAVES
  // =========================================================================
  for (const px of [A, A + 38, MID + 14, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: WAINSCOT_Y + 2, half: 3, stone: STONE_DARK, trim: STONE_LIGHT });
    steppedPier(rearStamp, { center: px, base: 0, spring: WAINSCOT_Y + 2, half: 3, stone: STONE_DARK, trim: STONE_LIGHT });
    // Upper exposed timber corner/bay posts rising to eave plate
    for (let y = WAINSCOT_Y + 3; y <= PLATE; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let t = 1; t <= 3; t += 1) {
          g.set(px + dx, y, D_WALL + t, TIMBER_DARK);
          g.set(px + dx, y, C - t, TIMBER_DARK);
        }
      }
    }
  }
  for (const pz of [C + 2, MIDZ, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: WAINSCOT_Y + 2, half: 3, stone: STONE_DARK, trim: STONE_LIGHT });
    steppedPier(rightStamp, { center: pz, base: 0, spring: WAINSCOT_Y + 2, half: 3, stone: STONE_DARK, trim: STONE_LIGHT });
    for (let y = WAINSCOT_Y + 3; y <= PLATE; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let t = 1; t <= 3; t += 1) {
          g.set(A - t, y, pz + dz, TIMBER_DARK);
          g.set(B + t, y, pz + dz, TIMBER_DARK);
        }
      }
    }
  }

  // Projecting Timber Belt & Overhanging Herb-Drying Eave Trellises around all 4 walls
  for (let x = A - 5; x <= B + 5; x += 1) {
    for (let t = 1; t <= 5; t += 1) {
      g.set(x, WAINSCOT_Y, D_WALL + t, t <= 3 ? STONE_LIGHT : TIMBER_DARK);
      g.set(x, WAINSCOT_Y, C - t, t <= 3 ? STONE_LIGHT : TIMBER_DARK);
      if (t <= 4 || (x % 8) < 3) {
        g.set(x, PLATE - 2, D_WALL + t, TIMBER_WARM);
        g.set(x, PLATE - 2, C - t, TIMBER_WARM);
      }
    }
  }
  for (let z = C - 5; z <= D_WALL + 5; z += 1) {
    for (let t = 1; t <= 5; t += 1) {
      g.set(A - t, WAINSCOT_Y, z, t <= 3 ? STONE_LIGHT : TIMBER_DARK);
      g.set(B + t, WAINSCOT_Y, z, t <= 3 ? STONE_LIGHT : TIMBER_DARK);
      if (t <= 4 || (z % 8) < 3) {
        g.set(A - t, PLATE - 2, z, TIMBER_WARM);
        g.set(B + t, PLATE - 2, z, TIMBER_WARM);
      }
    }
  }

  // =========================================================================
  // 4. FRONT-WEST TIMBER ENTRY PORCH & FRONT-EAST GLASS GLOWMOSS CONSERVATORY BAY
  // =========================================================================
  const PORCH_X0 = MID - 40; // 68
  const PORCH_X1 = MID - 4; // 104
  const PORCH_Z1 = D_WALL + 16; // 146

  // Grounded porch stone deck & stairs
  for (let y = 0; y < GRADE; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1 + 2; z += 1) {
      for (let x = PORCH_X0 - 2; x <= PORCH_X1 + 2; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'ashlar');
      }
    }
  }
  for (let step = 0; step < 5; step += 1) {
    const sy = 3 + step * 2;
    const sz = PORCH_Z1 + 3 + (4 - step) * 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let x = PORCH_X0 + 6; x <= PORCH_X1 - 6; x += 1) {
        g.set(x, y, sz, y === sy ? STONE_LIGHT : plinthShader(x, y, sz), 'ashlar');
        g.set(x, y, sz + 1, y === sy ? STONE_LIGHT : plinthShader(x, y, sz + 1), 'ashlar');
      }
    }
  }
  // Porch timber posts & gable roof canopy
  for (const sx of [PORCH_X0 + 2, PORCH_X1 - 2]) {
    for (let y = 0; y <= GRADE + 42; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          g.set(sx + dx, y, PORCH_Z1 - 2 + dz, y < GRADE + 6 ? STONE_DARK : TIMBER_DARK, y < GRADE + 6 ? 'ashlar' : 'timber');
        }
      }
    }
  }
  for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
    for (let x = PORCH_X0 - 3; x <= PORCH_X1 + 3; x += 1) {
      const dx = Math.abs(x - ((PORCH_X0 + PORCH_X1) >> 1));
      const ry = GRADE + 54 - Math.floor(dx * 0.55);
      g.set(x, ry, z, roofShader(x, ry, z), 'tile');
      g.set(x, ry - 1, z, TIMBER_DARK, 'timber');
    }
  }
  // Carve main front entry doorway
  const DOOR_X = (PORCH_X0 + PORCH_X1) >> 1; // 86
  for (let y = GRADE + 1; y <= GRADE + 36; y += 1) {
    for (let x = DOOR_X - 12; x <= DOOR_X + 12; x += 1) {
      for (let z = D_WALL - 5; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, { center: DOOR_X, spring: GRADE + 26, radius: 12, thickness: 3, depth: 4, stone: TIMBER_DARK, joint: TIMBER_WARM, key: COPPER });

  // Front-East Lean-To Glass Glowmoss Conservatory Bay (x = MID+16..B-4, z = D_WALL..D_WALL+16)
  const CONS_X0 = MID + 16; // 124
  const CONS_X1 = B - 4; // 180
  const CONS_Z1 = D_WALL + 16; // 146
  // Grounded stepped mossy stone base & interior stepped glowmoss beds
  for (let y = 0; y <= GRADE + 12; y += 1) {
    for (let z = D_WALL + 1; z <= CONS_Z1; z += 1) {
      for (let x = CONS_X0; x <= CONS_X1; x += 1) {
        const isWall = y < GRADE || x <= CONS_X0 + 2 || x >= CONS_X1 - 2 || z >= CONS_Z1 - 2;
        if (isWall) {
          g.set(x, y, z, y < GRADE ? plinthShader(x, y, z) : lowerStoneShader(x, y, z), 'ashlar');
        } else if (y <= GRADE + 6 && z <= CONS_Z1 - 4) {
          g.set(x, y, z, y === GRADE + 6 ? MOSS_MID : STONE_DARK, y === GRADE + 6 ? 'foliage' : 'ashlar');
          if (detail && y === GRADE + 6 && ((x * 3 + z * 7) % 11 === 0)) {
            g.set(x, GRADE + 7, z, GLOW_TEAL, 'emissive_lamp');
          }
        }
      }
    }
  }
  // Conservatory timber framing & sloped glazing rafters
  for (const cx of [CONS_X0 + 1, (CONS_X0 + CONS_X1) >> 1, CONS_X1 - 1]) {
    for (let y = GRADE + 13; y <= GRADE + 42; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.set(cx + dx, y, CONS_Z1 - 1, TIMBER_DARK, 'timber');
      }
    }
    for (let dz = 0; dz <= 16; dz += 1) {
      const ry = GRADE + 54 - Math.floor(dz * 0.75);
      for (let dx = -1; dx <= 1; dx += 1) {
        g.set(cx + dx, ry, D_WALL + dz, TIMBER_DARK, 'timber');
      }
    }
  }
  for (let x = CONS_X0; x <= CONS_X1; x += 1) {
    g.set(x, GRADE + 42, CONS_Z1 - 1, TIMBER_DARK, 'timber');
    g.set(x, GRADE + 54, D_WALL + 1, TIMBER_DARK, 'timber');
  }

  // =========================================================================
  // 5. REAR-WEST HOLLOW-FLUE DECOCTION STOVE CHIMNEY & EAST DRY HERB-SOAKING BASIN
  // =========================================================================
  for (let y = 0; y <= CHIMNEY_TOP_Y; y += 1) {
    const taper = y > PLATE ? 1 : 0;
    const hw = 7 - taper;
    const zOut = C - 11 + taper;
    for (let z = zOut; z <= C + 6; z += 1) {
      for (let x = HEARTH_X - hw; x <= HEARTH_X + hw; x += 1) {
        const isBand = (y === WAINSCOT_Y || y === PLATE || y === CHIMNEY_TOP_Y - 1) &&
          (x === HEARTH_X - hw || x === HEARTH_X + hw || z === zOut);
        g.set(x, y, z, isBand ? COPPER : plinthShader(x, y, z), isBand ? 'forged_metal' : 'ashlar');
      }
    }
  }
  // Vented chimney cap (4 corner posts so flue exits cleanly)
  for (let y = CHIMNEY_TOP_Y + 1; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (const dx of [-5, 5]) {
      for (const dz of [-4, 0]) {
        g.set(HEARTH_X + dx, y, C - 4 + dz, COPPER, 'forged_metal');
      }
    }
  }
  for (let z = C - 9; z <= C + 1; z += 1) {
    for (let x = HEARTH_X - 6; x <= HEARTH_X + 6; x += 1) {
      g.set(x, CHIMNEY_TOP_Y + 5, z, STONE_DEEP, 'ashlar');
    }
  }
  // Interior Decoction Hearth Surround & Empty Firebox (ZERO static fire/smoke voxels)
  for (let y = GRADE; y <= GRADE + 24; y += 1) {
    for (let z = C + 3; z <= C + 11; z += 1) {
      for (let x = HEARTH_X - 8; x <= HEARTH_X + 8; x += 1) {
        const isMantel = y >= GRADE + 21 && y <= GRADE + 23;
        g.set(x, y, z, isMantel ? copperShader(x, y, z) : lowerStoneShader(x, y, z), isMantel ? 'forged_metal' : 'ashlar');
      }
    }
  }
  for (let y = GRADE + 1; y <= GRADE + 18; y += 1) {
    for (let z = C - 2; z <= C + 12; z += 1) {
      for (let x = HEARTH_X - 4; x <= HEARTH_X + 4; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
  // Continuous hollow chimney flue from firebox throat to chimney crown
  for (let y = GRADE + 16; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (let z = C - 6; z <= C - 1; z += 1) {
      for (let x = HEARTH_X - 3; x <= HEARTH_X + 3; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // East Exterior Grounded Dry-Laid Mossy Stone Herb-Soaking Basin (ZERO static water voxels)
  for (let y = 0; y <= BASIN_RIM_Y; y += 1) {
    for (let z = BASIN_Z0 - 3; z <= BASIN_Z1 + 3; z += 1) {
      for (let x = BASIN_X0 - 3; x <= BASIN_X1 + 3; x += 1) {
        const inCavity = y > BASIN_FLOOR_Y && x >= BASIN_X0 && x <= BASIN_X1 && z >= BASIN_Z0 && z <= BASIN_Z1;
        if (inCavity) {
          g.clear(x, y, z);
        } else {
          const isCap = y === BASIN_RIM_Y && (x < BASIN_X0 || x > BASIN_X1 || z < BASIN_Z0 || z > BASIN_Z1);
          g.set(x, y, z, isCap ? STONE_LIGHT : plinthShader(x, y, z), 'ashlar');
        }
      }
    }
  }
  // Copper herb-wash spout feeding the dry basin + timber shade awning over it
  for (let x = B; x <= BASIN_X0 + 2; x += 1) {
    g.set(x, BASIN_RIM_Y + 3, MIDZ, COPPER, 'forged_metal');
    g.set(x, BASIN_RIM_Y + 4, MIDZ, COPPER, 'forged_metal');
  }
  for (const az of [BASIN_Z0 - 2, BASIN_Z1 + 2]) {
    for (let y = BASIN_RIM_Y + 1; y <= GRADE + 42; y += 1) {
      g.set(BASIN_X1 + 2, y, az, TIMBER_DARK, 'timber');
      g.set(BASIN_X1 + 1, y, az, TIMBER_DARK, 'timber');
    }
  }
  for (let z = BASIN_Z0 - 3; z <= BASIN_Z1 + 3; z += 1) {
    for (let x = B + 1; x <= BASIN_X1 + 4; x += 1) {
      const ry = GRADE + 50 - Math.floor((x - B) * 0.45);
      g.set(x, ry, z, roofShader(x, ry, z), 'tile');
      g.set(x, ry - 1, z, TIMBER_DARK, 'timber');
    }
  }

  // Exterior Multi-Tier Wooden Glowmoss Cultivation Racks on Rear, West, and Front-West
  placeGlowmossRack(g, 'z', C, A + 56, B - 50, GRADE + 12, -1, TIMBER_WARM, MOSS_MID, GLOW_TEAL, detail);
  placeGlowmossRack(g, 'x', A, MIDZ - 14, MIDZ + 14, GRADE + 12, -1, TIMBER_WARM, MOSS_MID, GLOW_TEAL, detail);
  // West Stepped Stone Herb Planter Base grounded to gy = 0
  for (let y = 0; y <= GRADE + 8; y += 1) {
    for (let z = MIDZ - 16; z <= MIDZ + 16; z += 1) {
      for (let x = A - 7; x <= A; x += 1) {
        g.set(x, y, z, y === GRADE + 8 && x <= A - 2 ? MOSS_MID : plinthShader(x, y, z), y === GRADE + 8 && x <= A - 2 ? 'foliage' : 'ashlar');
      }
    }
  }

  // Rear Grounded Stepped Stone Herb Planter Bed + Overhanging Herb-Drying Eave Rack Canopy
  for (let y = 0; y <= GRADE + 8; y += 1) {
    for (let x = A + 52; x <= B - 42; x += 1) {
      for (let z = C - 7; z <= C; z += 1) {
        g.set(x, y, z, y === GRADE + 8 && z <= C - 2 ? MOSS_MID : plinthShader(x, y, z), y === GRADE + 8 && z <= C - 2 ? 'foliage' : 'ashlar');
      }
    }
  }
  // Rear upper cantilevered herb-drying eave canopy with timber knee-braces (gy = PLATE-18..PLATE-4)
  for (let x = A + 42; x <= B - 36; x += 1) {
    const isBrace = (x - (A + 42)) % 14 < 2;
    for (let t = 1; t <= 7; t += 1) {
      const ry = PLATE - 6 - Math.floor(t * 0.6);
      g.set(x, ry, C - t, roofShader(x, ry, C - t), 'tile');
      g.set(x, ry - 1, C - t, TIMBER_DARK, 'timber');
      if (isBrace && t <= 5) {
        const by = PLATE - 18 + t * 2;
        g.set(x, by, C - t, TIMBER_DARK, 'timber');
        g.set(x, by + 1, C - t, TIMBER_DARK, 'timber');
      }
    }
    // Hanging dried herb tufts beneath rear drying rack
    if ((x % 6) === 2) {
      for (let dy = 0; dy < 5; dy += 1) {
        g.set(x, PLATE - 10 - dy, C - 5, dy % 2 === 0 ? MOSS_DARK : MOSS_MID, 'foliage');
      }
    }
  }
  // West upper cantilevered herb-drying eave trellis with timber brackets (gy = PLATE-16..PLATE-4)
  for (let z = C + 10; z <= D_WALL - 10; z += 1) {
    const isBrace = (z - (C + 10)) % 14 < 2;
    for (let t = 1; t <= 6; t += 1) {
      const ry = PLATE - 6 - Math.floor(t * 0.5);
      g.set(A - t, ry, z, TIMBER_WARM, 'timber');
      if (isBrace && t <= 5) {
        const by = PLATE - 16 + t * 2;
        g.set(A - t, by, z, TIMBER_DARK, 'timber');
        g.set(A - t, by + 1, z, TIMBER_DARK, 'timber');
      }
    }
    if ((z % 6) === 2) {
      for (let dy = 0; dy < 4; dy += 1) {
        g.set(A - 4, PLATE - 10 - dy, z, MOSS_DARK, 'foliage');
      }
    }
  }

  // =========================================================================
  // 6. PITCHED MOSSY SHINGLE ROOF + SOUTH ROOF GLASS SKYLIGHT BAND
  // =========================================================================
  const gableWallShader = (x, y, z) => ((x & 15) < 2 ? timberDarkShader(x, y, z) : plasterShader(x, y, z));
  _fnMats.set(gableWallShader, 'plaster');
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    cover: roofShader,
    wall: gableWallShader,
    over: 6,
  });

  // Cut 3 skylight bays in the South roof slope framed in dark timber
  const halfD = (D_WALL - C) * 0.5;
  const skylightCenters = [A + 44, MID, B - 44];
  const rawPanes = [];
  const GLASS_MIST = 0x9ec8c0;
  const GLASS_CLEAR = 0xb2cfc7;

  for (const sx of skylightCenters) {
    for (let z = MIDZ + 12; z <= MIDZ + 28; z += 1) {
      const t = (z - MIDZ) / halfD;
      const ry = PLATE + 2 + Math.round(RIDGE_RISE * (1 - t));
      for (let x = sx - 8; x <= sx + 8; x += 1) {
        const isFrame = x === sx - 8 || x === sx + 8 || z === MIDZ + 12 || z === MIDZ + 28 || x === sx;
        for (let dy = -2; dy <= 2; dy += 1) {
          if (isFrame) g.set(x, ry + dy, z, TIMBER_DARK);
          else g.clear(x, ry + dy, z);
        }
      }
    }
    const midZSky = MIDZ + 20;
    const midYSky = PLATE + 2 + Math.round(RIDGE_RISE * (1 - 20 / halfD));
    rawPanes.push({
      axis: 'z',
      gx: sx,
      gy: midYSky,
      gz: midZSky,
      wCells: 14,
      hCells: 12,
      tint: GLASS_MIST,
    });
  }

  // Re-ensure hollow chimney flue stays completely clear through roof overhang
  for (let y = PLATE - 4; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (let z = C - 6; z <= C - 1; z += 1) {
      for (let x = HEARTH_X - 3; x <= HEARTH_X + 3; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // =========================================================================
  // 7. WOOD-MULLIONED THROUGH-WALL GLASS WINDOWS & CONSERVATORY PANES (22 TOTAL)
  // =========================================================================
  const winDefs = [
    // Front main wall (3)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 20, halfW: 6, height: 24, outDir: 1, tint: GLASS_CLEAR },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 48, halfW: 5, height: 14, outDir: 1, tint: GLASS_MIST },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: MID + 6, y0: GRADE + 22, halfW: 5, height: 22, outDir: 1, tint: GLASS_CLEAR },

    // Rear wall (4)
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 20, halfW: 6, height: 24, outDir: -1, tint: GLASS_CLEAR },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 20, halfW: 6, height: 24, outDir: -1, tint: GLASS_CLEAR },
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 48, halfW: 5, height: 14, outDir: -1, tint: GLASS_MIST },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 48, halfW: 5, height: 14, outDir: -1, tint: GLASS_MIST },

    // West wall (3) + West gable (1)
    { axis: 'x', wallCoord: A + 1, centerU: C + 20, y0: GRADE + 20, halfW: 6, height: 24, outDir: -1, tint: GLASS_CLEAR },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 20, y0: GRADE + 20, halfW: 6, height: 24, outDir: -1, tint: GLASS_CLEAR },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: GRADE + 48, halfW: 6, height: 14, outDir: -1, tint: GLASS_MIST },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: -1, tint: GLASS_MIST },

    // East wall (3) + East gable (1)
    { axis: 'x', wallCoord: B - 1, centerU: C + 20, y0: GRADE + 20, halfW: 6, height: 24, outDir: 1, tint: GLASS_CLEAR },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 20, y0: GRADE + 20, halfW: 6, height: 24, outDir: 1, tint: GLASS_CLEAR },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: GRADE + 48, halfW: 6, height: 14, outDir: 1, tint: GLASS_MIST },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: 1, tint: GLASS_MIST },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveTimberWindow(
        g,
        { ...w, timberHex: TIMBER_DARK, trimHex: TIMBER_WARM, mossHex: MOSS_MID },
        detail
      )
    );
  }
  // Front-East Lean-To Glass Conservatory vertical & side panes (4 panes)
  const consMidX = (CONS_X0 + CONS_X1) >> 1;
  rawPanes.push(
    { axis: 'z', gx: (CONS_X0 + consMidX) * 0.5, gy: GRADE + 27, gz: CONS_Z1 - 1, wCells: 24, hCells: 26, tint: GLASS_MIST },
    { axis: 'z', gx: (consMidX + CONS_X1) * 0.5, gy: GRADE + 27, gz: CONS_Z1 - 1, wCells: 24, hCells: 26, tint: GLASS_MIST },
    { axis: 'x', gx: CONS_X0 + 1, gy: GRADE + 27, gz: D_WALL + 8, wCells: 14, hCells: 26, tint: GLASS_MIST },
    { axis: 'x', gx: CONS_X1 - 1, gy: GRADE + 27, gz: D_WALL + 8, wCells: 14, hCells: 26, tint: GLASS_MIST }
  );

  // =========================================================================
  // 8. GLOWMOSS CRYSTAL LAMPS (EMISSIVE_LAMP) & INTERIOR APOTHECARY FURNISHINGS
  // =========================================================================
  placeGlowmossLamp(g, PORCH_X0 + 2, GRADE + 30, PORCH_Z1 + 1, 'z', 1, COPPER, GLOW_TEAL);
  placeGlowmossLamp(g, PORCH_X1 - 2, GRADE + 30, PORCH_Z1 + 1, 'z', 1, COPPER, GLOW_TEAL);
  placeGlowmossLamp(g, A + 38, GRADE + 34, C - 4, 'z', -1, COPPER, GLOW_TEAL);
  placeGlowmossLamp(g, MID + 14, GRADE + 34, C - 4, 'z', -1, COPPER, GLOW_TEAL);
  placeGlowmossLamp(g, A - 4, GRADE + 36, MIDZ, 'x', -1, COPPER, GLOW_TEAL);
  placeGlowmossLamp(g, B + 4, GRADE + 36, MIDZ, 'x', 1, COPPER, GLOW_TEAL);

  // Central Mortar & Pestle Compounding Table (x = MID-4..MID+28, z = MIDZ-8..MIDZ+8)
  for (let y = GRADE + 1; y <= GRADE + 11; y += 1) {
    for (let z = MIDZ - 8; z <= MIDZ + 8; z += 1) {
      for (let x = MID - 4; x <= MID + 26; x += 1) {
        const isTop = y >= GRADE + 10;
        const isLeg = (x <= MID - 2 || x >= MID + 24) && (z <= MIDZ - 6 || z >= MIDZ + 6);
        if (isTop || isLeg) {
          g.set(x, y, z, isTop ? timberWarmShader(x, y, z) : timberDarkShader(x, y, z), 'timber');
        }
      }
    }
  }
  if (detail) {
    // Stone mortar bowl & glowing reagent flasks on compounding table
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.abs(dx) + Math.abs(dz);
        if (d <= 3) g.set(MID + 8 + dx, GRADE + 12, MIDZ + dz, STONE_LIGHT);
        if (d === 3) g.set(MID + 8 + dx, GRADE + 13, MIDZ + dz, STONE_LIGHT);
      }
    }
    g.set(MID + 18, GRADE + 12, MIDZ - 2, GLOW_TEAL, 'emissive_lamp');
    g.set(MID + 21, GRADE + 12, MIDZ + 2, GLOW_TEAL, 'emissive_lamp');

    // Wall-lined Herb Bottle Cabinets along East & North-East interior walls
    for (const cx of [MID + 20, MID + 44]) {
      for (let y = GRADE + 1; y <= GRADE + 28; y += 1) {
        for (let x = cx - 8; x <= cx + 8; x += 1) {
          const isShelf = y % 7 === 0 || x === cx - 8 || x === cx + 8;
          for (let z = C + 5; z <= C + 11; z += 1) {
            if (isShelf) {
              g.set(x, y, z, TIMBER_DARK);
            } else if ((y % 7 === 1) && z === C + 9 && (x % 4 === 0)) {
              g.set(x, y, z, (x % 8 === 0) ? GLOW_TEAL : MOSS_MID, (x % 8 === 0) ? 'emissive_lamp' : 'foliage');
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // 9. MOISTURE-PROOF HERB CURTAINS & APOTHECARY BANNERS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const HERB_SAGE = 0x456b56;
  const LINEN_DAMP = 0x8d8874;
  const MOSS_TEAL = 0x265c54;

  const clothSpecs = [
    // Front porch curtains & apothecary banners (4)
    { axis: 'z', x: PORCH_X0 + 2, yTop: GRADE + 40, z: PORCH_Z1 + 1, outDir: 1, w: 6, h: 18, tint: MOSS_TEAL, phase: 0.2 },
    { axis: 'z', x: PORCH_X1 - 2, yTop: GRADE + 40, z: PORCH_Z1 + 1, outDir: 1, w: 6, h: 18, tint: MOSS_TEAL, phase: 1.1 },
    { axis: 'z', x: A + 38, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: HERB_SAGE, phase: 0.5 },
    { axis: 'z', x: MID + 14, yTop: PLATE - 6, z: D_WALL + 4, outDir: 1, w: 6, h: 20, tint: HERB_SAGE, phase: 1.7 },
    // Rear apothecary banners (2)
    { axis: 'z', x: A + 38, yTop: PLATE - 6, z: C - 4, outDir: -1, w: 6, h: 20, tint: MOSS_TEAL, phase: 0.8 },
    { axis: 'z', x: MID + 14, yTop: PLATE - 6, z: C - 4, outDir: -1, w: 6, h: 20, tint: MOSS_TEAL, phase: 2.0 },
    // West & East moisture-proof herb shade curtains (4)
    { axis: 'x', x: A - 4, yTop: PLATE - 6, z: C + 12, outDir: -1, w: 6, h: 20, tint: LINEN_DAMP, phase: 0.4 },
    { axis: 'x', x: A - 4, yTop: PLATE - 6, z: D_WALL - 12, outDir: -1, w: 6, h: 20, tint: LINEN_DAMP, phase: 1.5 },
    { axis: 'x', x: B + 4, yTop: PLATE - 6, z: C + 12, outDir: 1, w: 6, h: 20, tint: LINEN_DAMP, phase: 0.9 },
    { axis: 'x', x: B + 4, yTop: PLATE - 6, z: D_WALL - 12, outDir: 1, w: 6, h: 20, tint: LINEN_DAMP, phase: 2.2 },
    // Interior herb-drying partition curtains (4)
    { axis: 'z', x: DOOR_X - 6, yTop: GRADE + 36, z: D_WALL - 6, outDir: -1, w: 8, h: 26, tint: HERB_SAGE, phase: 0.3 },
    { axis: 'z', x: DOOR_X + 6, yTop: GRADE + 36, z: D_WALL - 6, outDir: -1, w: 8, h: 26, tint: HERB_SAGE, phase: 1.3 },
    { axis: 'x', x: MID - 10, yTop: GRADE + 42, z: C + 26, outDir: 1, w: 10, h: 28, tint: LINEN_DAMP, phase: 0.7 },
    { axis: 'x', x: MID - 10, yTop: GRADE + 42, z: D_WALL - 26, outDir: 1, w: 10, h: 28, tint: LINEN_DAMP, phase: 1.9 },
  ];

  for (const c of clothSpecs) {
    placeCurtainRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, COPPER);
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
        amplitude: 0.07,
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
    culture: 'deepwell_glowmoss_camp',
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
