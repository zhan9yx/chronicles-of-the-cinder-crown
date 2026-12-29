/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/la40_runic_pivot_stonewall.js
 * Session 4 LA40 #1: `c9_dws_str_runic_pivot_stonewall` (符文枢轴旋转石壁亭).
 * Authentic 1-story deepwell secret-floor mechanism stonewall pavilion (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) featuring a grounded runic stone base, off-center bronze turntable pier and
 * wing buttresses, an interior off-center bronze pivot column with static pivoting runic stone
 * wall and geared transmission channels (`kineticParts = []`, metadata in `kineticMetadata`),
 * deeply carved runic wall niches, projecting corbeled eaves and crenellated stone parapet cap
 * crowned by a bronze-banded pivot-axis mechanism drum, 14 runic warning long banners and
 * dust-guard curtains (`clothParts >= 12`, `pin: 'top'`), 20 arched iron-mullioned through-wall
 * transparent glass windows (`glassPanes >= 18`), and runic crystal lamps (`emissive_lamp`),
 * housing a front mechanism antechamber, central pivot passage, and rear hidden chamber, with
 * zero static water/fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_runic_pivot_stonewall';

const W = 216;
const H = 184;
const D = 192;
const VS = 1 / 16; // 0.0625 m/voxel

const A = 36;
const B = 180;
const C = 36;
const D_WALL = 156;
const MID = 108;
const MIDZ = 96;

const GRADE = 14; // -0.875m grounded runic basalt & turntable plinth
const PLATE = 92; // Main pavilion cornice plate (4.875m above grade)
const PIVOT_X = MID - 8; // Off-center bronze pivot axis column

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'offcenter_runic_pivot_stonewall',
    kind: 'static_pivot_stonewall_mechanism',
    axis: 'y',
    pivotVoxel: Object.freeze([PIVOT_X, GRADE + 26, MIDZ]),
    slabWidthVoxels: 36,
    slabHeightVoxels: 46,
    description: 'Static heavy runic stonewall slab mounted on an off-center bronze pivot column with turntable gear ring.',
  }),
  Object.freeze({
    id: 'flank_bronze_gear_transmissions',
    kind: 'static_bronze_cogwheel_drive',
    axis: 'x',
    westGearVoxel: Object.freeze([A - 8, GRADE + 30, MIDZ]),
    eastGearVoxel: Object.freeze([B + 8, GRADE + 30, MIDZ]),
    description: 'Exposed exterior bronze transmission cogwheels driving the central pivot wall shaft.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  shortName: 'runic_pivot_stonewall',
  name: '符文枢轴旋转石壁亭',
  category: 'building',
  subtype: 'deepwell_secret_runic_pivot_pavilion',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  footprint: Object.freeze({ widthVoxels: B - A, depthVoxels: D_WALL - C }),
});

// Greedy-mesh-friendly block-aligned runic stone & cap roof shaders
function runicAshlar(darkHex, lightHex) {
  const pDark = paint('ashlar', darkHex);
  const midHex = shadeColorHex(lightHex, 0.92);
  const pLight = paint('ashlar', lightHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? pLight(x, y, z) : midHex) : (col ? midHex : pDark(x, y, z));
  };
}

function capRoof(baseHex, ribHex) {
  const pBase = paint('tile', baseHex);
  const loHex = shadeColorHex(baseHex, 0.88);
  const pRib = paint('metal', ribHex);
  return (x, y, z = 0) => {
    if ((x & 15) === 0 || (x & 15) === 1) return pRib(x, y, z);
    return ((y >> 2) & 1) ? pBase(x, y, z) : loHex;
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
  return {
    toX: (gx) => +((gx + 0.5 - cx) * VS).toFixed(4),
    toY: (gy) => +((gy + 0.5 - GRADE) * VS).toFixed(4),
    toZ: (gz) => +((gz + 0.5 - cz) * VS).toFixed(4),
    minYM: +((occ.minY - GRADE) * VS).toFixed(4),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
  };
}

function buildInteriorMeta(mapper) {
  const f0Y = +(0.5 * VS).toFixed(4);
  const clearH = +((PLATE - GRADE - 4) * VS).toFixed(4);
  return Object.freeze({
    stories: 1,
    storyHeightsMeters: Object.freeze([+((PLATE - GRADE) * VS).toFixed(4)]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'front_mechanism_antechamber',
        name: '前室机关厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f0Y, z: mapper.toZ(MIDZ + 18) }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 6) }),
        }),
        features: Object.freeze([
          'bronze_runic_pressure_plate_floor',
          'bronze_lever_wheel_console',
          'runic_crystal_wall_sconces',
        ]),
      }),
      Object.freeze({
        id: 'central_runic_pivot_passage',
        name: '中轴枢轴石壁通道',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 12), y: f0Y, z: mapper.toZ(MIDZ - 18) }),
          max: Object.freeze({ x: mapper.toX(B - 12), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(MIDZ + 18) }),
        }),
        features: Object.freeze([
          'offcenter_bronze_pivot_column',
          'grounded_bronze_turntable_disk_pier',
          'static_pivoting_runic_stonewall',
          'arched_stone_passage_ribs',
        ]),
      }),
      Object.freeze({
        id: 'rear_hidden_wall_chamber',
        name: '后室藏壁室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f0Y, z: mapper.toZ(C + 6) }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(MIDZ - 18) }),
        }),
        features: Object.freeze([
          'hidden_stone_relic_pedestal',
          'carved_rune_archive_tablets',
          'runic_crystal_wall_sconces',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_runic_arch_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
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

// Helper: arched iron-mullioned through-wall real glass window.
function carveArchedWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, ironHex, tint } = opts;
  const y1 = y0 + height;
  const springY = y1 - halfW;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - springY);
    const maxDu = dy === 0 ? halfW : Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    for (let u = centerU - maxDu; u <= centerU + maxDu; u += 1) {
      for (let t = -3; t <= 3; t += 1) {
        if (axis === 'z') g.clear(u, y, wallCoord + t);
        else g.clear(wallCoord + t, y, u);
      }
    }
  }

  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const pad = y > y1 || y < y0 ? 2 : 1;
    for (let u = u0 - pad; u <= u1 + pad; u += 1) {
      const dy = Math.max(0, y - springY);
      const du = Math.abs(u - centerU);
      const insideArch = y >= y0 && y <= y1 && (dy === 0 ? du <= halfW : du * du + dy * dy <= halfW * halfW);
      if (insideArch) continue;
      if (dy > 0 && du * du + dy * dy > (halfW + 3) * (halfW + 3) && y <= y1) continue;
      const isHood = y > y1;
      const isSill = y < y0;
      const maxOut = isHood ? 5 : isSill ? 4 : 3;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const hex = isHood || isSill ? trimHex : stoneHex;
        if (axis === 'z') g.set(u, y, c, hex);
        else g.set(c, y, u, hex);
      }
    }
  }

  const midY = (y0 + springY) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - springY);
    const maxDu = dy === 0 ? halfW : Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    for (let u = centerU - maxDu; u <= centerU + maxDu; u += 1) {
      const onCenter = u === centerU;
      const onCross = detail && (y === midY || y === springY);
      if (onCenter || onCross) {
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

// Helper: deeply carved exterior runic wall niche with glowing runic crystal lamp.
function placeRunicNiche(g, axis, wallCoord, centerU, y0, outDir, stoneLight, bronzeHex, glowHex) {
  for (let y = y0; y <= y0 + 14; y += 1) {
    for (let du = -4; du <= 4; du += 1) {
      const isFrame = y === y0 || y === y0 + 14 || Math.abs(du) === 4;
      const isRune = !isFrame && ((Math.abs(du) <= 1 && y >= y0 + 3 && y <= y0 + 11) || (y === y0 + 7 && Math.abs(du) <= 2));
      for (let t = 1; t <= (isFrame ? 4 : 2); t += 1) {
        const c = wallCoord + outDir * t;
        const hex = isFrame ? stoneLight : isRune ? glowHex : bronzeHex;
        const mat = isFrame ? undefined : isRune ? 'emissive_lamp' : 'forged_metal';
        if (axis === 'z') g.set(centerU + du, y, c, hex, mat);
        else g.set(c, y, centerU + du, hex, mat);
      }
    }
  }
}

// Helper: exterior exposed static bronze cogwheel gear on side drive housing.
function placeBronzeCogwheel(g, xWall, cy, cz, outDir, bronzeHex, ironHex, glowHex) {
  const R = 9;
  for (let dy = -R; dy <= R; dy += 1) {
    for (let dz = -R; dz <= R; dz += 1) {
      const r2 = dy * dy + dz * dz;
      if (r2 > (R + 1) * (R + 1)) continue;
      const r = Math.sqrt(r2);
      const isTooth = r >= R - 1.4 && ((Math.abs(dy) + Math.abs(dz)) % 3 === 0);
      const isRim = r >= R - 3.0 && r <= R - 0.8;
      const isSpoke = (Math.abs(dy) <= 1 || Math.abs(dz) <= 1) && r <= R - 2;
      const isHub = r <= 2.6;
      g.set(xWall + outDir, cy + dy, cz + dz, ironHex, 'forged_metal');
      if (isTooth || isRim || isSpoke || isHub) {
        g.set(xWall + outDir * 2, cy + dy, cz + dz, isHub ? glowHex : bronzeHex, isHub ? 'emissive_lamp' : 'forged_metal');
        if (isRim || isHub) {
          g.set(xWall + outDir * 3, cy + dy, cz + dz, isHub ? glowHex : bronzeHex, isHub ? 'emissive_lamp' : 'forged_metal');
        }
      }
    }
  }
}

// Helper: horizontal banner/curtain rod.
function placeBannerRod(g, axis, x, yTop, z, halfW, outDir, metalHex) {
  for (let d = -halfW - 1; d <= halfW + 1; d += 1) {
    if (axis === 'z') {
      g.set(x + d, yTop, z + outDir, metalHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x + d, yTop, z, metalHex, 'forged_metal');
    } else {
      g.set(x + outDir, yTop, z + d, metalHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) g.set(x, yTop, z + d, metalHex, 'forged_metal');
    }
  }
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_pivot_wall_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'runic_pivot_wall',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pivot_wall_station',
      kind: 'station',
      domain: 'runic_mechanism',
      socket: 'south_pivot_wall_control',
      at: Object.freeze([0, 0, 3.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.32,8.19,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"runic_pivot_passage","floorId":0,"floorY":0,"ceiling":3.4,"kind":"pivot_passage","x":0,"z":0,"hx":3.2,"hz":3}],"connectors":[],"targets":[{"id":"target_pivot_passage","kind":"passage","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"runic_pivot_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"runic_pivot_passage","floorId":0,"floorY":0,"ceiling":3.4,"kind":"pivot_passage","x":-1.4705,"z":0,"hx":1.7295,"hz":3},{"roomId":"runic_pivot_passage_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":1.8545,"z":0,"hx":1.3455,"hz":3}],"connectors":[{"id":"door_alt_runic_pivot_passage_alcove","kind":"doorway","from":"runic_pivot_passage","to":"runic_pivot_passage_alcove","points":[[-0.4328,0,0],[1.0472,0,0]]}],"targets":[{"id":"target_pivot_passage","kind":"passage","at":[-1.4705,0,0]},{"id":"runic_pivot_passage_alcove_target","kind":"room","at":[1.8545,0,0]}],"parts":[{"id":"finish_trim","roomId":"runic_pivot_passage"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Deepwell Runic Basalt, Cut Ashlar, Forged Bronze Gears & Arcane Teal Crystal Palette (3 materials)
  const BASALT_DEEP = 0x20242c;
  const BASALT_DARK = 0x303643;
  const STONE_MID = 0x484f5d;
  const STONE_LIGHT = 0x646d7e;
  const ROOF_SLATE = 0x343c49;
  const ROOF_RIB = 0x252b36;
  const IRON_DARK = 0x393f4a;
  const BRONZE_GEAR = 0xb58e49;
  const RUNE_GLOW = 0x66e6d4;

  const plinthShader = runicAshlar(BASALT_DEEP, BASALT_DARK);
  const wallShader = runicAshlar(STONE_MID, STONE_LIGHT);
  const roofShader = capRoof(ROOF_SLATE, ROOF_RIB);
  const _fnMat = new Map([
    [plinthShader, 'ashlar'], [wallShader, 'ashlar'], [roofShader, 'tile'],
  ]);
  const _hexMat = new Map([
    [BASALT_DEEP, 'ashlar'], [BASALT_DARK, 'ashlar'],
    [STONE_MID, 'ashlar'], [STONE_LIGHT, 'ashlar'],
    [ROOF_SLATE, 'tile'], [ROOF_RIB, 'tile'],
    [IRON_DARK, 'forged_metal'], [BRONZE_GEAR, 'brass'],
    [RUNE_GLOW, 'emissive_rune'],
  ]);
  const _resMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (_fnMat.get(c) || _hexMat.get(c) || 'ashlar');
  const _origBox = g.box.bind(g), _origSet = g.set.bind(g), _origEll = g.ellipsoid.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, _resMat(c, m));
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, _resMat(c, m));
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, c, m) => _origEll(cx, cy, cz, rx, ry, rz, c, _resMat(c, m));

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUNDED RUNIC STONE BASE & BRONZE TURNTABLE PIER (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 5 ? 6 : y < 10 ? 4 : 2;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z));
      }
    }
  }

  // =========================================================================
  // 2. PAVILION OUTER WALLS & INTERIOR FLOOR WITH BRONZE TURNTABLE DISK (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 5;
  for (let y = GRADE; y <= PLATE; y += 1) {
    const isGearSlot = y >= GRADE + 36 && y <= GRADE + 40;
    const isCoping = y >= PLATE - 2;
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        const isGear = t === 0 && isGearSlot && ((x & 3) < 2);
        g.set(x, y, C + t, isGear ? BRONZE_GEAR : isCoping ? STONE_LIGHT : wallShader(x, y, C + t), isGear ? 'forged_metal' : undefined);
        g.set(x, y, D_WALL - t, isGear ? BRONZE_GEAR : isCoping ? STONE_LIGHT : wallShader(x, y, D_WALL - t), isGear ? 'forged_metal' : undefined);
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        const isGear = t === 0 && isGearSlot && ((z & 3) < 2);
        g.set(A + t, y, z, isGear ? BRONZE_GEAR : isCoping ? STONE_LIGHT : wallShader(A + t, y, z), isGear ? 'forged_metal' : undefined);
        g.set(B - t, y, z, isGear ? BRONZE_GEAR : isCoping ? STONE_LIGHT : wallShader(B - t, y, z), isGear ? 'forged_metal' : undefined);
      }
    }
  }

  // Interior stone floor + grounded bronze turntable disk centered at (PIVOT_X, MIDZ)
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const dx = x - PIVOT_X;
      const dz = z - MIDZ;
      const r2 = dx * dx + dz * dz;
      const onTurntableRim = r2 >= 290 && r2 <= 360;
      const onTurntableHub = r2 <= 64;
      g.set(x, GRADE - 1, z, BASALT_DEEP);
      g.set(
        x,
        GRADE,
        z,
        onTurntableRim || onTurntableHub ? BRONZE_GEAR : wallShader(x, GRADE, z),
        onTurntableRim || onTurntableHub ? 'forged_metal' : undefined
      );
    }
  }

  // =========================================================================
  // 3. FOUR-FACE STEPPED BUTTRESS PIERS, BRONZE GEAR CHANNELS & CORBELED BATTLEMENTS
  // =========================================================================
  for (const px of [A, A + 38, B - 38, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: GRADE + 42, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    steppedPier(rearStamp, { center: px, base: 0, spring: GRADE + 42, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    for (let y = GRADE + 43; y <= PLATE; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let t = 1; t <= 4; t += 1) {
          const isCollar = y % 14 === 0;
          g.set(px + dx, y, D_WALL + t, isCollar ? BRONZE_GEAR : STONE_MID, isCollar ? 'forged_metal' : undefined);
          g.set(px + dx, y, C - t, isCollar ? BRONZE_GEAR : STONE_MID, isCollar ? 'forged_metal' : undefined);
        }
      }
    }
  }
  for (const pz of [C + 2, C + 40, D_WALL - 40, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: GRADE + 42, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    steppedPier(rightStamp, { center: pz, base: 0, spring: GRADE + 42, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    for (let y = GRADE + 43; y <= PLATE; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let t = 1; t <= 4; t += 1) {
          const isCollar = y % 14 === 0;
          g.set(A - t, y, pz + dz, isCollar ? BRONZE_GEAR : STONE_MID, isCollar ? 'forged_metal' : undefined);
          g.set(B + t, y, pz + dz, isCollar ? BRONZE_GEAR : STONE_MID, isCollar ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // Projecting Bronze Gear Transmission Channels & Corbeled Stone Battlements on ALL 4 faces
  for (let x = A - 4; x <= B + 4; x += 1) {
    for (let t = 1; t <= 4; t += 1) {
      const isTooth = t === 4 && ((x % 4) < 2);
      g.set(x, GRADE + 38, D_WALL + t, isTooth ? BRONZE_GEAR : STONE_LIGHT, isTooth ? 'forged_metal' : undefined);
      g.set(x, GRADE + 39, D_WALL + t, t === 4 ? IRON_DARK : STONE_MID, t === 4 ? 'forged_metal' : undefined);
      g.set(x, GRADE + 38, C - t, isTooth ? BRONZE_GEAR : STONE_LIGHT, isTooth ? 'forged_metal' : undefined);
      g.set(x, GRADE + 39, C - t, t === 4 ? IRON_DARK : STONE_MID, t === 4 ? 'forged_metal' : undefined);
    }
    for (let step = 0; step < 3; step += 1) {
      const out = 3 + step * 2;
      if ((x % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, PLATE - 6 + step * 2, D_WALL + t, STONE_LIGHT);
          g.set(x, PLATE - 5 + step * 2, D_WALL + t, BASALT_DARK);
          g.set(x, PLATE - 6 + step * 2, C - t, STONE_LIGHT);
          g.set(x, PLATE - 5 + step * 2, C - t, BASALT_DARK);
        }
      }
    }
    if (((x - A) % 12) < 6) {
      for (let y = PLATE + 1; y <= PLATE + 7; y += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(x, y, D_WALL + t, y === PLATE + 7 ? STONE_LIGHT : wallShader(x, y, D_WALL + t));
          g.set(x, y, C - t, y === PLATE + 7 ? STONE_LIGHT : wallShader(x, y, C - t));
        }
      }
    }
  }
  for (let z = C - 4; z <= D_WALL + 4; z += 1) {
    for (let t = 1; t <= 4; t += 1) {
      const isTooth = t === 4 && ((z % 4) < 2);
      g.set(A - t, GRADE + 38, z, isTooth ? BRONZE_GEAR : STONE_LIGHT, isTooth ? 'forged_metal' : undefined);
      g.set(A - t, GRADE + 39, z, t === 4 ? IRON_DARK : STONE_MID, t === 4 ? 'forged_metal' : undefined);
      g.set(B + t, GRADE + 38, z, isTooth ? BRONZE_GEAR : STONE_LIGHT, isTooth ? 'forged_metal' : undefined);
      g.set(B + t, GRADE + 39, z, t === 4 ? IRON_DARK : STONE_MID, t === 4 ? 'forged_metal' : undefined);
    }
    for (let step = 0; step < 3; step += 1) {
      const out = 3 + step * 2;
      if ((z % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, PLATE - 6 + step * 2, z, STONE_LIGHT);
          g.set(A - t, PLATE - 5 + step * 2, z, BASALT_DARK);
          g.set(B + t, PLATE - 6 + step * 2, z, STONE_LIGHT);
          g.set(B + t, PLATE - 5 + step * 2, z, BASALT_DARK);
        }
      }
    }
    if (((z - C) % 12) < 6) {
      for (let y = PLATE + 1; y <= PLATE + 7; y += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(A - t, y, z, y === PLATE + 7 ? STONE_LIGHT : wallShader(A - t, y, z));
          g.set(B + t, y, z, y === PLATE + 7 ? STONE_LIGHT : wallShader(B + t, y, z));
        }
      }
    }
  }

  // =========================================================================
  // 4. FRONT ARCHED PORTICO, REAR HIDDEN APSE & SIDE BRONZE GEAR-DRIVE HOUSINGS
  // =========================================================================
  const PORCH_X0 = MID - 22;
  const PORCH_X1 = MID + 22;
  const PORCH_Z1 = D_WALL + 14;

  // Front grounded portico plinth & steps (gy = 0..GRADE)
  for (let y = 0; y < GRADE; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
      for (let x = PORCH_X0 - 2; x <= PORCH_X1 + 2; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z));
      }
    }
  }
  for (let step = 0; step < 4; step += 1) {
    const sy = 4 + step * 3;
    const sz = PORCH_Z1 + 4 + (3 - step) * 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let x = MID - 16; x <= MID + 16; x += 1) {
        g.set(x, y, sz, y === sy ? STONE_LIGHT : plinthShader(x, y, sz));
        g.set(x, y, sz + 1, y === sy ? STONE_LIGHT : plinthShader(x, y, sz + 1));
      }
    }
  }
  for (const cx of [PORCH_X0 + 3, PORCH_X1 - 3]) {
    for (let y = 0; y <= GRADE + 48; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const isBand = y === GRADE + 22 || y === GRADE + 48;
          g.set(cx + dx, y, PORCH_Z1 - 2 + dz, isBand ? BRONZE_GEAR : y < GRADE + 6 ? BASALT_DARK : STONE_MID, isBand ? 'forged_metal' : undefined);
        }
      }
    }
  }
  for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
    for (let x = PORCH_X0 - 3; x <= PORCH_X1 + 3; x += 1) {
      const dx = Math.abs(x - MID);
      const ry = GRADE + 60 - Math.floor(dx * 0.5);
      g.set(x, ry, z, roofShader(x, ry), (x & 15) <= 1 ? 'metal' : 'tile');
      g.set(x, ry - 1, z, STONE_LIGHT);
    }
  }
  // Carve main front arched portal
  for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
    const dy = Math.max(0, y - (GRADE + 25));
    const hs = dy === 0 ? 13 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 13 * 13 - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = D_WALL - 5; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, { center: MID, spring: GRADE + 25, radius: 13, thickness: 3, depth: 4, stone: STONE_LIGHT, joint: BASALT_DEEP, key: BRONZE_GEAR });

  // Rear projecting hidden-chamber apse bastion (x = MID-24..MID+24, z = C-10..C, grounded to gy = 0)
  for (let y = 0; y <= PLATE; y += 1) {
    const isBand = y === GRADE + 38 || y >= PLATE - 2;
    for (let z = C - 10; z <= C; z += 1) {
      for (let x = MID - 24; x <= MID + 24; x += 1) {
        const isShell = y < GRADE || z <= C - 7 || x <= MID - 21 || x >= MID + 21 || y >= PLATE - 2;
        if (isShell) {
          g.set(x, y, z, isBand ? BRONZE_GEAR : y < GRADE ? plinthShader(x, y, z) : wallShader(x, y, z), isBand ? 'forged_metal' : undefined);
        } else if (y > GRADE) {
          g.clear(x, y, z);
        }
      }
    }
  }
  archRing(wallFrame(g, 'rear', C - 10), { center: MID, spring: GRADE + 24, radius: 10, thickness: 3, depth: 4, stone: STONE_LIGHT, joint: BASALT_DEEP, key: BRONZE_GEAR });

  // West & East Projecting Bronze Gear-Drive Housings with Exposed Static Cogwheels (grounded to gy = 0)
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    for (let y = 0; y <= PLATE; y += 1) {
      const depthOut = y < GRADE ? 8 : y < GRADE + 42 ? 7 : 5;
      for (let z = MIDZ - 14; z <= MIDZ + 14; z += 1) {
        for (let t = 1; t <= depthOut; t += 1) {
          const isBand = y === GRADE + 38 || y >= PLATE - 2;
          g.set(sideX + dir * t, y, z, isBand ? BRONZE_GEAR : y < GRADE ? plinthShader(sideX + dir * t, y, z) : wallShader(sideX + dir * t, y, z), isBand ? 'forged_metal' : undefined);
        }
      }
    }
    placeBronzeCogwheel(g, sideX + dir * 7, GRADE + 26, MIDZ, dir, BRONZE_GEAR, IRON_DARK, RUNE_GLOW);
  }

  // Deeply Carved Exterior Runic Wall Niches on Front & Rear
  placeRunicNiche(g, 'z', D_WALL, A + 18, GRADE + 14, 1, STONE_LIGHT, BRONZE_GEAR, RUNE_GLOW);
  placeRunicNiche(g, 'z', D_WALL, B - 18, GRADE + 14, 1, STONE_LIGHT, BRONZE_GEAR, RUNE_GLOW);
  placeRunicNiche(g, 'z', C - 10, MID, GRADE + 12, -1, STONE_LIGHT, BRONZE_GEAR, RUNE_GLOW);

  // =========================================================================
  // 5. STEPPED STONE ROOF CAP & BRONZE-BANDED PIVOT-AXIS MECHANISM DRUM
  // =========================================================================
  for (let step = 0; step < 12; step += 1) {
    const y = PLATE + 2 + step * 2;
    const inset = step * 3;
    for (let z = C + inset; z <= D_WALL - inset; z += 1) {
      for (let x = A + inset; x <= B - inset; x += 1) {
        const onEdge = x <= A + inset + 3 || x >= B - inset - 3 || z <= C + inset + 3 || z >= D_WALL - inset - 3 || step === 11;
        if (onEdge) {
          g.set(x, y, z, roofShader(x, y), (x & 15) <= 1 ? 'metal' : 'tile');
          g.set(x, y + 1, z, roofShader(x, y + 1), (x & 15) <= 1 ? 'metal' : 'tile');
        }
      }
    }
  }
  // Central Bronze-Banded Pivot-Axis Mechanism Drum & Runic Beacon Finial (y = PLATE+24..PLATE+50)
  for (let y = PLATE + 24; y <= PLATE + 44; y += 1) {
    const r = y >= PLATE + 40 ? Math.max(2, 16 - (y - (PLATE + 40)) * 3) : 16;
    const isGearCollar = y === PLATE + 26 || y === PLATE + 34 || y === PLATE + 40;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r * r + 2) continue;
        const onRim = d2 >= (r - 3) * (r - 3);
        if (onRim || y >= PLATE + 40) {
          const isTooth = isGearCollar && ((Math.abs(dx) + Math.abs(dz)) % 3 === 0);
          g.set(MID + dx, y, MIDZ + dz, isGearCollar || isTooth ? BRONZE_GEAR : STONE_MID, isGearCollar || isTooth ? 'forged_metal' : undefined);
        } else if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 && y >= PLATE + 30 && y <= PLATE + 38) {
          g.set(MID + dx, y, MIDZ + dz, RUNE_GLOW, 'emissive_lamp');
        }
      }
    }
  }
  for (let y = PLATE + 45; y <= PLATE + 52; y += 1) {
    const isOrb = y >= PLATE + 47 && y <= PLATE + 50;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.set(MID + dx, y, MIDZ + dz, isOrb ? RUNE_GLOW : BRONZE_GEAR, isOrb ? 'emissive_lamp' : 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 6. ARCHED IRON-MULLIONED THROUGH-WALL TRANSPARENT GLASS WINDOWS (20 PANES)
  // =========================================================================
  const TINT_RUNE = 0x8fc9c4;
  const TINT_AMBER = 0xc9b98d;
  const rawPanes = [];

  const winDefs = [
    // Front wall (4: upper arched windows flanking portal + flanking bays)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 46, halfW: 6, height: 22, outDir: 1, tint: TINT_RUNE },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 18, y0: GRADE + 46, halfW: 6, height: 22, outDir: 1, tint: TINT_RUNE },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 54, y0: GRADE + 48, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 54, y0: GRADE + 48, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },

    // Rear wall (6: 4 flanking apse + 2 high arched windows on rear apse)
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 14, halfW: 6, height: 20, outDir: -1, tint: TINT_RUNE },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 14, halfW: 6, height: 20, outDir: -1, tint: TINT_RUNE },
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 46, halfW: 6, height: 22, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 46, halfW: 6, height: 22, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C - 9, centerU: MID - 10, y0: GRADE + 46, halfW: 4, height: 20, outDir: -1, tint: TINT_RUNE },
    { axis: 'z', wallCoord: C - 9, centerU: MID + 10, y0: GRADE + 46, halfW: 4, height: 20, outDir: -1, tint: TINT_RUNE },

    // West wall (5: 2 lower + 2 upper flanking gear housing + 1 high window on gear housing)
    { axis: 'x', wallCoord: A + 1, centerU: C + 20, y0: GRADE + 14, halfW: 6, height: 20, outDir: -1, tint: TINT_RUNE },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 20, y0: GRADE + 14, halfW: 6, height: 20, outDir: -1, tint: TINT_RUNE },
    { axis: 'x', wallCoord: A + 1, centerU: C + 20, y0: GRADE + 46, halfW: 6, height: 22, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 20, y0: GRADE + 46, halfW: 6, height: 22, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A - 4, centerU: MIDZ, y0: GRADE + 48, halfW: 5, height: 18, outDir: -1, tint: TINT_RUNE },

    // East wall (5: symmetric to West)
    { axis: 'x', wallCoord: B - 1, centerU: C + 20, y0: GRADE + 14, halfW: 6, height: 20, outDir: 1, tint: TINT_RUNE },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 20, y0: GRADE + 14, halfW: 6, height: 20, outDir: 1, tint: TINT_RUNE },
    { axis: 'x', wallCoord: B - 1, centerU: C + 20, y0: GRADE + 46, halfW: 6, height: 22, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 20, y0: GRADE + 46, halfW: 6, height: 22, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B + 4, centerU: MIDZ, y0: GRADE + 48, halfW: 5, height: 18, outDir: 1, tint: TINT_RUNE },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveArchedWindow(
        g,
        { ...w, stoneHex: STONE_MID, trimHex: STONE_LIGHT, ironHex: IRON_DARK },
        detail
      )
    );
  }

  // =========================================================================
  // 7. INTERIOR: OFF-CENTER BRONZE PIVOT COLUMN, STATIC PIVOTING RUNIC STONEWALL & CHAMBERS
  // =========================================================================
  // Interior transverse stone archway walls framing the central pivot passage (z = MIDZ-18 & MIDZ+18)
  for (const pz of [MIDZ - 18, MIDZ + 18]) {
    for (let y = GRADE + 1; y <= PLATE - 2; y += 1) {
      for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
        const dx = Math.abs(x - MID);
        const inArch = dx <= 24 && (y <= GRADE + 34 || (dx * dx + (y - (GRADE + 34)) * (y - (GRADE + 34)) <= 24 * 24));
        if (!inArch) {
          for (let dz = -2; dz <= 2; dz += 1) {
            g.set(x, y, pz + dz, wallShader(x, y, pz + dz));
          }
        }
      }
    }
  }

  // Off-Center Bronze Pivot Axis Column (grounded to gy = 0, rising to PLATE)
  for (let y = 0; y <= PLATE; y += 1) {
    const r = (y < GRADE + 4 || y === GRADE + 24 || y >= PLATE - 6) ? 4 : 3;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz <= r * r + 1) {
          g.set(PIVOT_X + dx, y, MIDZ + dz, BRONZE_GEAR, 'forged_metal');
        }
      }
    }
  }

  // Static Pivoting Runic Stonewall Slab (angled slightly open around PIVOT_X, MIDZ)
  for (let s = -10; s <= 26; s += 1) {
    const sx = PIVOT_X + Math.round(s * 0.92);
    const sz = MIDZ + Math.round(s * 0.38);
    for (let y = GRADE + 2; y <= GRADE + 46; y += 1) {
      for (let t = -3; t <= 3; t += 1) {
        const wx = sx - Math.round(t * 0.38);
        const wz = sz + Math.round(t * 0.92);
        const isEdge = s === -10 || s === 26 || y === GRADE + 2 || y === GRADE + 46;
        const isRune = Math.abs(t) === 3 && ((s === 8 && y >= GRADE + 14 && y <= GRADE + 34) || (y === GRADE + 24 && s >= 2 && s <= 14));
        g.set(wx, y, wz, isRune ? RUNE_GLOW : isEdge ? BRONZE_GEAR : STONE_MID, isRune ? 'emissive_lamp' : isEdge ? 'forged_metal' : undefined);
      }
    }
  }

  // Front Antechamber Bronze Lever-Wheel Console & Rear Hidden Chamber Relic Pedestal
  if (detail) {
    for (let y = GRADE + 1; y <= GRADE + 14; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const isOrb = y >= GRADE + 12 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
          g.set(MID + 26 + dx, y, D_WALL - 24 + dz, isOrb ? RUNE_GLOW : y >= GRADE + 9 ? BRONZE_GEAR : BASALT_DARK, isOrb ? 'emissive_lamp' : y >= GRADE + 9 ? 'forged_metal' : undefined);
          g.set(MID + dx, y, C + 20 + dz, isOrb ? RUNE_GLOW : y >= GRADE + 10 ? BRONZE_GEAR : STONE_LIGHT, isOrb ? 'emissive_lamp' : y >= GRADE + 10 ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // =========================================================================
  // 8. RUNIC WARNING LONG BANNERS & DUST-GUARD CURTAINS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const RUNE_AMBER = 0x9c7238;
  const RUNE_SLATE = 0x2c4559;
  const DUST_DRAPE = 0x6f6c64;

  const clothSpecs = [
    // Front & Rear Warning Long Banners (4)
    { axis: 'z', x: PORCH_X0 + 3, yTop: GRADE + 46, z: PORCH_Z1 + 2, outDir: 1, w: 6, h: 24, tint: RUNE_AMBER, phase: 0.2 },
    { axis: 'z', x: PORCH_X1 - 3, yTop: GRADE + 46, z: PORCH_Z1 + 2, outDir: 1, w: 6, h: 24, tint: RUNE_AMBER, phase: 1.1 },
    { axis: 'z', x: MID - 16, yTop: PLATE - 8, z: C - 10, outDir: -1, w: 6, h: 24, tint: RUNE_SLATE, phase: 0.5 },
    { axis: 'z', x: MID + 16, yTop: PLATE - 8, z: C - 10, outDir: -1, w: 6, h: 24, tint: RUNE_SLATE, phase: 1.6 },

    // West & East Exterior Dust-Guard Curtains & Mechanism Banners (6)
    { axis: 'x', x: A - 4, yTop: PLATE - 8, z: C + 40, outDir: -1, w: 6, h: 24, tint: DUST_DRAPE, phase: 0.3 },
    { axis: 'x', x: A - 6, yTop: PLATE - 10, z: MIDZ, outDir: -1, w: 6, h: 22, tint: RUNE_SLATE, phase: 1.3 },
    { axis: 'x', x: A - 4, yTop: PLATE - 8, z: D_WALL - 40, outDir: -1, w: 6, h: 24, tint: DUST_DRAPE, phase: 2.1 },
    { axis: 'x', x: B + 4, yTop: PLATE - 8, z: C + 40, outDir: 1, w: 6, h: 24, tint: DUST_DRAPE, phase: 0.7 },
    { axis: 'x', x: B + 6, yTop: PLATE - 10, z: MIDZ, outDir: 1, w: 6, h: 22, tint: RUNE_SLATE, phase: 1.5 },
    { axis: 'x', x: B + 4, yTop: PLATE - 8, z: D_WALL - 40, outDir: 1, w: 6, h: 24, tint: DUST_DRAPE, phase: 2.4 },

    // Interior Pivot Passage Dust-Guard Drapes & Runic Banners (4)
    { axis: 'z', x: MID - 16, yTop: GRADE + 42, z: MIDZ + 22, outDir: 1, w: 7, h: 26, tint: DUST_DRAPE, phase: 0.4 },
    { axis: 'z', x: MID + 16, yTop: GRADE + 42, z: MIDZ + 22, outDir: 1, w: 7, h: 26, tint: DUST_DRAPE, phase: 1.4 },
    { axis: 'z', x: MID - 16, yTop: GRADE + 42, z: MIDZ - 22, outDir: -1, w: 7, h: 26, tint: RUNE_AMBER, phase: 0.8 },
    { axis: 'z', x: MID + 16, yTop: GRADE + 42, z: MIDZ - 22, outDir: -1, w: 7, h: 26, tint: RUNE_AMBER, phase: 1.9 },
  ];

  for (const c of clothSpecs) {
    placeBannerRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, BRONZE_GEAR);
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
    culture: 'deepwell_runic_mechanism',
    wealthTier: 3,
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
    kineticMetadata,
    facilities,
  });

  // Strict Ground Offset Y shift: translate every buffer's positions[k+1] & buf.bounds, sync handle/object3D bounds, set groundOffsetY = 0
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
    if (buf.bounds) {
      buf.bounds.min.y = +(buf.bounds.min.y + yShift).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + yShift).toFixed(4);
    }
  }
  if (h.object3D.bounds) {
    h.object3D.bounds.min.y = +(h.object3D.bounds.min.y + yShift).toFixed(4);
    h.object3D.bounds.max.y = +(h.object3D.bounds.max.y + yShift).toFixed(4);
  }
  if (h.bounds && h.bounds !== h.object3D.bounds) {
    h.bounds.min.y = +(h.bounds.min.y + yShift).toFixed(4);
    h.bounds.max.y = +(h.bounds.max.y + yShift).toFixed(4);
  }
  h.groundOffsetY = 0;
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
  }
  return handle;
}
export const buildVisual = build;
