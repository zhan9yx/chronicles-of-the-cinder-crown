/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/la38_expedition_memorial_camp.js
 * Session 4 LA38 #6: `c9_dws_enc_expedition_memorial_camp` (远征纪念营地碑棚).
 * Authentic 1-story deepwell secret-floor expedition memorial camp pavilion (`VS = 1/16`,
 * `GRADE = 14`, `minY = -0.875m`) featuring a grounded cut-stone memorial plinth and dwarf
 * parapet walls, braced heavy-timber colonnade framing with a pitched thick wood-shingle roof,
 * a central bronze-relief expedition memorial stele and relic display alcove, four corner
 * weathered-iron-shield flagpoles, a north-west hollow-flue vigil stove (`facilities.hearths`,
 * zero fire/smoke/water voxels), 16 faded expedition war banners, memorial silk ribbons and
 * canvas windbreak curtains (`clothParts >= 14`, `pin: 'top'`), 20 wood-mullioned through-wall
 * transparent glass windows (`glassPanes >= 18`), eternal-vigil copper lanterns (`emissive_lamp`),
 * and an interior with inscribed stone table, campaign wooden crates, and old map stand.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

function lockRoofMat(g, { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 7 }, coverMat, wallMat) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  function at(x, z) {
    const u = Math.abs(x - cx) / (x1 - cx), v = Math.abs(z - cz) / (z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4) - sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v));
  }
  for (let z = z0 - over; z <= z1 + over; z++) for (let x = x0 - over; x <= x1 + over; x++) {
    const h = at(x, z), low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
    const edge = x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
    if (edge) {
      g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall, wallMat);
      (g.roofSeams ??= []).push([x, z, plate, h]);
    }
    g.box(x, low, z, x, h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, cover, coverMat);
  }
}
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_enc_expedition_memorial_camp';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 180;
const D = 184;

const A = 32;
const B = 192;
const C = 34;
const D_WALL = 130;
const MID = 112;
const MIDZ = 82;

const GRADE = 14;
const PLATE = 86; // 1F timber-and-stone memorial shelter (4.375m clear)
const RIDGE_RISE = 38; // Roof ridge at y = 124

const HEARTH_X = A + 36; // 68
const CHIMNEY_TOP_Y = 144;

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
      id: 'memorial_camp_vigil_stove',
      kind: 'camp_vigil_stone_hearth',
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
  shortName: 'expedition_memorial_camp',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  facilities,
});

// Calm weathered granite & heavy timber-shingle shaders.
function memorialStone(lowHex, highHex) {
  const hiP = paint('ashlar', highHex);
  const midP = paint('ashlar', shadeColorHex(highHex, 0.93));
  const loP = paint('ashlar', lowHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    const fn = (row & 1) ? (col ? hiP : midP) : (col ? midP : loP);
    return fn(x, y, z);
  };
}

function timberShingleRoof(baseHex, ribHex) {
  const baseP = paint('tile', baseHex);
  const loP = paint('tile', shadeColorHex(baseHex, 0.88));
  const ribP = paint('timber', ribHex);
  return (x, y, z = 0) => {
    if ((x & 15) === 0 || (x & 15) === 1) return ribP(x, y, z);
    return ((y >> 2) & 1) ? baseP(x, y, z) : loP(x, y, z);
  };
}

function plankFloor(baseHex) {
  const hiP = paint('timber', baseHex);
  const loP = paint('timber', shadeColorHex(baseHex, 0.91));
  return (x, y, z) => ((((x >> 2) + (z >> 3)) & 1) ? hiP(x, y, z) : loP(x, y, z));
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
        id: 'expedition_memorial_stele_sanctuary',
        name: '远征铭碑与遗物陈列区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID - 18), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(B - 5), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'bronze_relief_expedition_memorial_stele',
          'stone_relic_display_alcove',
          'inscribed_stone_table_and_map_stand',
          'eternal_vigil_copper_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'vigil_hearth_and_camp_supply_bay',
        name: '守夜暖炉与行军补给区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 5), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(MID - 18), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'hollow_flue_camp_vigil_stove',
          'campaign_wooden_supply_crates',
          'windbreak_canvas_curtains',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_memorial_timber_portal',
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

// Helper: wood-mullioned through-wall real glass window with stepped timber hood.
function carveCampWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, timberHex, trimHex, tint } = opts;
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

  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const pad = y > y1 || y < y0 ? 2 : 1;
    for (let u = u0 - pad; u <= u1 + pad; u += 1) {
      if (y >= y0 && y <= y1 && u >= u0 && u <= u1) continue;
      const isHood = y > y1;
      const isSill = y < y0;
      const maxOut = isHood ? 5 : isSill ? 4 : 3;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const hex = isHood ? timberHex : isSill ? stoneHex : trimHex;
        const mat = isHood ? 'timber' : isSill ? 'ashlar' : 'timber';
        if (axis === 'z') g.set(u, y, c, hex, mat);
        else g.set(c, y, u, hex, mat);
      }
    }
  }

  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      const onRim = y === y0 || y === y1 || u === u0 || u === u1;
      const onCross = u === centerU || (detail && y === midY);
      if (onRim || onCross) {
        const c = wallCoord + outDir;
        if (axis === 'z') g.set(u, y, c, timberHex, 'timber');
        else g.set(c, y, u, timberHex, 'timber');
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

// Helper: eternal-vigil copper memorial lantern (emissive_lamp).
function placeVigilLantern(g, x, y, z, axis, dir, copperHex, glowHex) {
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

// Helper: corner flagpole with grounded stone base & weathered iron shield crest.
function placeCornerFlagpole(g, fx, fz, plinthShader, timberHex, ironHex, bronzeHex) {
  // Grounded stone footing (gy = 0..GRADE+10)
  for (let y = 0; y <= GRADE + 10; y += 1) {
    const hw = y < GRADE ? 4 : 3;
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        g.set(fx + dx, y, fz + dz, plinthShader(fx + dx, y, fz + dz), 'ashlar');
      }
    }
  }
  // Tall iron-banded flagpole shaft (gy = GRADE+11..122)
  for (let y = GRADE + 11; y <= 122; y += 1) {
    const isBand = (y % 16 === 0) || y >= 118;
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 1) {
          g.set(fx + dx, y, fz + dz, isBand ? ironHex : timberHex, isBand ? 'forged_metal' : 'timber');
        }
      }
    }
  }
  // Weathered iron shield crest mounted on the pole at gy = GRADE+32..GRADE+44
  const outZ = fz > MIDZ ? 2 : -2;
  for (let dy = 0; dy <= 10; dy += 1) {
    const hw = dy < 3 ? 2 : 3;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isBoss = Math.abs(dx) <= 1 && dy >= 4 && dy <= 7;
      g.set(fx + dx, GRADE + 32 + dy, fz + outZ, isBoss ? bronzeHex : ironHex, 'forged_metal');
    }
  }
  // Horizontal banner crossbar at top of pole (y = 114)
  for (let dx = -4; dx <= 4; dx += 1) {
    g.set(fx + dx, 114, fz + (fz > MIDZ ? 2 : -2), ironHex, 'forged_metal');
  }
}

// Helper: horizontal banner/curtain rod.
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Solemn weathered memorial granite, dark cedar timber, weathered iron, aged bronze, warm copper vigil glow
  const STONE_DEEP = 0x2f333a;
  const STONE_DARK = 0x454a54;
  const STONE_LIGHT = 0x676e7a;
  const TIMBER_DARK = 0x473527;
  const TIMBER_WARM = 0x664d38;
  const PLASTER_AGED = 0x8f8878;
  const SHINGLE_BASE = 0x443930;
  const IRON_WEATHERED = 0x3b4048;
  const BRONZE_AGED = 0x947344;
  const VIGIL_GLOW = 0xffbd59;

  const plinthShader = memorialStone(STONE_DEEP, STONE_DARK);
  const wallStoneShader = memorialStone(STONE_DARK, STONE_LIGHT);
  const roofShader = timberShingleRoof(SHINGLE_BASE, TIMBER_DARK, 'timber');
  const floorShader = plankFloor(TIMBER_WARM);

  const wrapCamp = (fn) => (u0, v0, d0, u1, v1, d1, c, k) => fn(u0, v0, d0, u1, v1, d1, c, k || (c === BRONZE_AGED ? 'brass' : 'ashlar'));
  const frontStamp = wrapCamp(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapCamp(wallFrame(g, 'rear', C));
  const leftStamp = wrapCamp(wallFrame(g, 'left', A));
  const rightStamp = wrapCamp(wallFrame(g, 'right', B));

  // =========================================================================
  // 1. GROUNDED HEAVY MEMORIAL STONE PLINTH (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 5 : y < 10 ? 3 : 1;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'ashlar');
      }
    }
  }

  // =========================================================================
  // 2. DWARF CUT-STONE PARAPET + BRACED TIMBER COLONNADE SHELL (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 4;
  const PARAPET_Y = GRADE + 22; // 36

  for (let y = GRADE; y <= PLATE; y += 1) {
    const isStone = y <= PARAPET_Y;
    const isBeamY = y === PARAPET_Y + 1 || y === PARAPET_Y + 2 || y >= PLATE - 3;
    for (let x = A; x <= B; x += 1) {
      const isPost = (x - A) % 24 < 3;
      for (let t = 0; t < WALL_T; t += 1) {
        const cHex = isStone ? wallStoneShader(x, y, C + t) : (isBeamY || isPost) ? TIMBER_DARK : PLASTER_AGED;
        const dHex = isStone ? wallStoneShader(x, y, D_WALL - t) : (isBeamY || isPost) ? TIMBER_DARK : PLASTER_AGED;
        const wMat = isStone ? 'ashlar' : (isBeamY || isPost) ? 'timber' : 'plaster';
        g.set(x, y, C + t, cHex, wMat);
        g.set(x, y, D_WALL - t, dHex, wMat);
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      const isPost = (z - C) % 24 < 3;
      for (let t = 0; t < WALL_T; t += 1) {
        const aHex = isStone ? wallStoneShader(A + t, y, z) : (isBeamY || isPost) ? TIMBER_DARK : PLASTER_AGED;
        const bHex = isStone ? wallStoneShader(B - t, y, z) : (isBeamY || isPost) ? TIMBER_DARK : PLASTER_AGED;
        const wMat = isStone ? 'ashlar' : (isBeamY || isPost) ? 'timber' : 'plaster';
        g.set(A + t, y, z, aHex, wMat);
        g.set(B - t, y, z, bHex, wMat);
      }
    }
  }
  // Interior Stone & Aged Timber Floor
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const nearCenter = Math.abs(x - MID) <= 22 && Math.abs(z - MIDZ) <= 20;
      g.set(x, GRADE - 1, z, STONE_DEEP, 'ashlar');
      g.set(x, GRADE, z, nearCenter ? wallStoneShader(x, GRADE, z) : floorShader(x, GRADE, z), nearCenter ? 'ashlar' : 'timber');
    }
  }

  // =========================================================================
  // 3. FOUR-FACE STEPPED PIERS, BRACED TIMBER COLONNADE & OVERHANGING EAVES
  // =========================================================================
  for (const px of [A, A + 38, B - 38, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PARAPET_Y + 2, half: 4, stone: STONE_DARK, trim: STONE_LIGHT });
    steppedPier(rearStamp, { center: px, base: 0, spring: PARAPET_Y + 2, half: 4, stone: STONE_DARK, trim: STONE_LIGHT });
    for (let y = PARAPET_Y + 3; y <= PLATE; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(px + dx, y, D_WALL + t, y % 14 === 0 ? IRON_WEATHERED : TIMBER_DARK, y % 14 === 0 ? 'forged_metal' : 'timber');
          g.set(px + dx, y, C - t, y % 14 === 0 ? IRON_WEATHERED : TIMBER_DARK, y % 14 === 0 ? 'forged_metal' : 'timber');
        }
      }
    }
  }
  for (const pz of [C + 2, MIDZ, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PARAPET_Y + 2, half: 4, stone: STONE_DARK, trim: STONE_LIGHT });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PARAPET_Y + 2, half: 4, stone: STONE_DARK, trim: STONE_LIGHT });
    for (let y = PARAPET_Y + 3; y <= PLATE; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(A - t, y, pz + dz, y % 14 === 0 ? IRON_WEATHERED : TIMBER_DARK, y % 14 === 0 ? 'forged_metal' : 'timber');
          g.set(B + t, y, pz + dz, y % 14 === 0 ? IRON_WEATHERED : TIMBER_DARK, y % 14 === 0 ? 'forged_metal' : 'timber');
        }
      }
    }
  }

  // Projecting Parapet Coping & Corbeled Braced Timber Eaves on ALL 4 faces
  for (let x = A - 4; x <= B + 4; x += 1) {
    for (let t = 1; t <= 4; t += 1) {
      g.set(x, PARAPET_Y, D_WALL + t, t === 4 ? BRONZE_AGED : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(x, PARAPET_Y, C - t, t === 4 ? BRONZE_AGED : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
    }
    for (let step = 0; step < 3; step += 1) {
      const y = PLATE - 9 + step * 2;
      const out = 3 + step * 2;
      if ((x % 10) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, y, D_WALL + t, step === 2 ? TIMBER_WARM : TIMBER_DARK, 'timber');
          g.set(x, y + 1, D_WALL + t, TIMBER_DARK, 'timber');
          g.set(x, y, C - t, step === 2 ? TIMBER_WARM : TIMBER_DARK, 'timber');
          g.set(x, y + 1, C - t, TIMBER_DARK, 'timber');
        }
      }
    }
  }
  for (let z = C - 4; z <= D_WALL + 4; z += 1) {
    for (let t = 1; t <= 4; t += 1) {
      g.set(A - t, PARAPET_Y, z, t === 4 ? BRONZE_AGED : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(B + t, PARAPET_Y, z, t === 4 ? BRONZE_AGED : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
    }
    for (let step = 0; step < 3; step += 1) {
      const y = PLATE - 9 + step * 2;
      const out = 3 + step * 2;
      if ((z % 10) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, y, z, step === 2 ? TIMBER_WARM : TIMBER_DARK, 'timber');
          g.set(A - t, y + 1, z, TIMBER_DARK, 'timber');
          g.set(B + t, y, z, step === 2 ? TIMBER_WARM : TIMBER_DARK, 'timber');
          g.set(B + t, y + 1, z, TIMBER_DARK, 'timber');
        }
      }
    }
  }

  // Four Corner Weathered-Iron-Shield Flagpoles
  placeCornerFlagpole(g, A - 8, D_WALL + 8, plinthShader, TIMBER_DARK, IRON_WEATHERED, BRONZE_AGED);
  placeCornerFlagpole(g, B + 8, D_WALL + 8, plinthShader, TIMBER_DARK, IRON_WEATHERED, BRONZE_AGED);
  placeCornerFlagpole(g, A - 8, C - 8, plinthShader, TIMBER_DARK, IRON_WEATHERED, BRONZE_AGED);
  placeCornerFlagpole(g, B + 8, C - 8, plinthShader, TIMBER_DARK, IRON_WEATHERED, BRONZE_AGED);

  // =========================================================================
  // 4. FRONT MEMORIAL ENTRY PORTICO, REAR RELIC NICHE & WEST/EAST OFFERING BENCHES
  // =========================================================================
  const PORCH_X0 = MID - 22; // 90
  const PORCH_X1 = MID + 22; // 134
  const PORCH_Z1 = D_WALL + 16; // 146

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
      for (let x = MID - 14; x <= MID + 14; x += 1) {
        g.set(x, y, sz, y === sy ? STONE_LIGHT : plinthShader(x, y, sz), 'ashlar');
        g.set(x, y, sz + 1, y === sy ? STONE_LIGHT : plinthShader(x, y, sz + 1), 'ashlar');
      }
    }
  }
  for (const sx of [PORCH_X0 + 2, PORCH_X1 - 2]) {
    for (let y = 0; y <= GRADE + 44; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          g.set(sx + dx, y, PORCH_Z1 - 2 + dz, y < GRADE + 8 ? STONE_DARK : TIMBER_DARK, y < GRADE + 8 ? 'ashlar' : 'timber');
        }
      }
    }
  }
  for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
    for (let x = PORCH_X0 - 3; x <= PORCH_X1 + 3; x += 1) {
      const dx = Math.abs(x - MID);
      const ry = GRADE + 56 - Math.floor(dx * 0.52);
      g.set(x, ry, z, roofShader(x, ry), 'tile');
      g.set(x, ry - 1, z, TIMBER_DARK, 'timber');
    }
  }
  // Carve main front archway
  for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
    const dy = Math.max(0, y - (GRADE + 25));
    const hs = dy === 0 ? 13 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 13 * 13 - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = D_WALL - 5; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, { center: MID, spring: GRADE + 25, radius: 13, thickness: 3, depth: 4, stone: STONE_LIGHT, joint: STONE_DEEP, key: BRONZE_AGED });

  // Rear Projecting Stone Relic Display Alcove (x = MID-2..MID+34, z = C-9..C, grounded to gy = 0)
  for (let y = 0; y <= GRADE + 42; y += 1) {
    for (let z = C - 9; z <= C; z += 1) {
      for (let x = MID - 2; x <= MID + 34; x += 1) {
        const isShell = y < GRADE || z <= C - 7 || x <= MID || x >= MID + 32 || y >= GRADE + 38;
        if (isShell) {
          const isCap = y === GRADE + 42;
          g.set(x, y, z, isCap ? BRONZE_AGED : y < GRADE ? plinthShader(x, y, z) : wallStoneShader(x, y, z), isCap ? 'forged_metal' : 'ashlar');
        } else {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Exterior bronze emblem plaque, stepped canopy & arched molding on Rear Relic Alcove
  archRing(wrapCamp(wallFrame(g, 'rear', C - 9)), {
    center: MID + 16,
    spring: GRADE + 24,
    radius: 9,
    thickness: 2,
    depth: 3,
    stone: STONE_LIGHT,
    joint: STONE_DEEP,
    key: BRONZE_AGED,
  });
  for (let x = MID - 4; x <= MID + 36; x += 1) {
    for (let t = 0; t < 3; t += 1) {
      const ry = GRADE + 43 + t;
      const zOut = C - 12 + t * 2;
      for (let z = zOut; z <= C; z += 1) {
        g.set(x, ry, z, t === 0 ? TIMBER_DARK : roofShader(x, ry), t === 0 ? 'timber' : 'tile');
      }
    }
  }
  // Rear grounded memorial offering bench & carved tablet bay between chimney and relic alcove
  for (let y = 0; y <= GRADE + 10; y += 1) {
    for (let z = C - 7; z <= C; z += 1) {
      for (let x = HEARTH_X + 10; x <= MID - 5; x += 1) {
        g.set(x, y, z, y === GRADE + 10 ? TIMBER_WARM : plinthShader(x, y, z), y === GRADE + 10 ? 'timber' : 'ashlar');
      }
    }
  }
  for (let y = GRADE + 16; y <= GRADE + 34; y += 1) {
    for (let x = HEARTH_X + 14; x <= MID - 9; x += 1) {
      const isBorder = y === GRADE + 16 || y === GRADE + 34 || x === HEARTH_X + 14 || x === MID - 9;
      for (let t = 1; t <= (isBorder ? 4 : 2); t += 1) {
        g.set(x, y, C - t, isBorder ? STONE_LIGHT : BRONZE_AGED, isBorder ? 'ashlar' : 'forged_metal');
      }
    }
  }
  // Rear intermediate stepped buttress piers & timber mid-band stringcourse
  for (const rpx of [MID - 3, MID + 35]) {
    steppedPier(rearStamp, { center: rpx, base: 0, spring: PARAPET_Y + 2, half: 3, stone: STONE_DARK, trim: STONE_LIGHT });
  }
  for (let x = A - 2; x <= B + 2; x += 1) {
    if (x >= HEARTH_X - 8 && x <= HEARTH_X + 8) continue;
    for (let t = 1; t <= 3; t += 1) {
      g.set(x, GRADE + 43, C - t, t === 3 ? BRONZE_AGED : TIMBER_DARK, t === 3 ? 'forged_metal' : 'timber');
      g.set(x, GRADE + 44, C - t, TIMBER_DARK, 'timber');
    }
  }

  // West & East Grounded Exterior Offering Benches & Sheltered Supply Racks
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    for (let y = 0; y <= GRADE + 10; y += 1) {
      for (let z = MIDZ - 16; z <= MIDZ + 16; z += 1) {
        for (let t = 1; t <= 7; t += 1) {
          g.set(sideX + dir * t, y, z, y === GRADE + 10 ? TIMBER_WARM : plinthShader(sideX + dir * t, y, z), y === GRADE + 10 ? 'timber' : 'ashlar');
        }
      }
    }
  }

  // =========================================================================
  // 5. NORTH-WEST HOLLOW-FLUE VIGIL STOVE & CHIMNEY (ZERO FIRE/SMOKE VOXELS)
  // =========================================================================
  for (let y = 0; y <= CHIMNEY_TOP_Y; y += 1) {
    const taper = y > PLATE ? 1 : 0;
    const hw = 7 - taper;
    const zOut = C - 11 + taper;
    for (let z = zOut; z <= C + 6; z += 1) {
      for (let x = HEARTH_X - hw; x <= HEARTH_X + hw; x += 1) {
        const isCollar = (y === PARAPET_Y || y === PLATE || y === CHIMNEY_TOP_Y - 1) &&
          (x === HEARTH_X - hw || x === HEARTH_X + hw || z === zOut);
        g.set(x, y, z, isCollar ? IRON_WEATHERED : plinthShader(x, y, z), isCollar ? 'forged_metal' : 'ashlar');
      }
    }
  }
  for (let y = CHIMNEY_TOP_Y + 1; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (const dx of [-5, 5]) {
      for (const dz of [-4, 0]) {
        g.set(HEARTH_X + dx, y, C - 4 + dz, IRON_WEATHERED, 'forged_metal');
      }
    }
  }
  for (let z = C - 9; z <= C + 1; z += 1) {
    for (let x = HEARTH_X - 6; x <= HEARTH_X + 6; x += 1) {
      g.set(x, CHIMNEY_TOP_Y + 5, z, STONE_DEEP, 'ashlar');
    }
  }
  // Interior Vigil Stove Surround & Empty Firebox
  for (let y = GRADE; y <= GRADE + 24; y += 1) {
    for (let z = C + 3; z <= C + 11; z += 1) {
      for (let x = HEARTH_X - 8; x <= HEARTH_X + 8; x += 1) {
        const isMantel = y >= GRADE + 21 && y <= GRADE + 23;
        g.set(x, y, z, isMantel ? BRONZE_AGED : wallStoneShader(x, y, z), isMantel ? 'forged_metal' : 'ashlar');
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
  // Continuous hollow chimney flue up to chimney crown
  for (let y = GRADE + 16; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (let z = C - 6; z <= C - 1; z += 1) {
      for (let x = HEARTH_X - 3; x <= HEARTH_X + 3; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // =========================================================================
  // 6. PITCHED THICK TIMBER-SHINGLE ROOF
  // =========================================================================
  lockRoofMat(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D_WALL,
    plate: PLATE,
    rise: RIDGE_RISE,
    hip: false,
    cover: roofShader,
    wall: (x) => ((x & 15) < 2 ? TIMBER_DARK : PLASTER_AGED),
    over: 6,
  }, 'tile', 'plaster');
  // Re-ensure hollow chimney flue stays completely clear through roof overhang
  for (let y = PLATE - 4; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (let z = C - 6; z <= C - 1; z += 1) {
      for (let x = HEARTH_X - 3; x <= HEARTH_X + 3; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // =========================================================================
  // 7. WOOD-MULLIONED THROUGH-WALL TRANSPARENT GLASS WINDOWS (20 PANES)
  // =========================================================================
  const TINT_WARM = 0xc9b892;
  const TINT_COOL = 0xa4bcc2;
  const rawPanes = [];

  const winDefs = [
    // Front wall (4) + Front flanking high clerestory (2)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 18, halfW: 6, height: 22, outDir: 1, tint: TINT_COOL },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 18, y0: GRADE + 18, halfW: 6, height: 22, outDir: 1, tint: TINT_COOL },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_WARM },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 18, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_WARM },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 50, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_WARM },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 50, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_WARM },

    // Rear wall (6)
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 18, halfW: 6, height: 22, outDir: -1, tint: TINT_COOL },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 18, halfW: 6, height: 22, outDir: -1, tint: TINT_COOL },
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_WARM },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_WARM },
    { axis: 'z', wallCoord: C + 1, centerU: MID - 16, y0: GRADE + 48, halfW: 5, height: 13, outDir: -1, tint: TINT_WARM },
    { axis: 'z', wallCoord: C + 1, centerU: MID + 16, y0: GRADE + 48, halfW: 5, height: 13, outDir: -1, tint: TINT_WARM },

    // West wall (4) + West gable (1)
    { axis: 'x', wallCoord: A + 1, centerU: C + 22, y0: GRADE + 18, halfW: 6, height: 22, outDir: -1, tint: TINT_COOL },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 22, y0: GRADE + 18, halfW: 6, height: 22, outDir: -1, tint: TINT_COOL },
    { axis: 'x', wallCoord: A + 1, centerU: C + 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_WARM },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: -1, tint: TINT_WARM },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: -1, tint: TINT_WARM },

    // East wall (4) + East gable (1)
    { axis: 'x', wallCoord: B - 1, centerU: C + 22, y0: GRADE + 18, halfW: 6, height: 22, outDir: 1, tint: TINT_COOL },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 22, y0: GRADE + 18, halfW: 6, height: 22, outDir: 1, tint: TINT_COOL },
    { axis: 'x', wallCoord: B - 1, centerU: C + 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_WARM },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 22, y0: GRADE + 46, halfW: 5, height: 14, outDir: 1, tint: TINT_WARM },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 14, outDir: 1, tint: TINT_WARM },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveCampWindow(
        g,
        { ...w, stoneHex: STONE_LIGHT, timberHex: TIMBER_DARK, trimHex: TIMBER_WARM },
        detail
      )
    );
  }

  // =========================================================================
  // 8. CENTRAL BRONZE-RELIEF EXPEDITION MEMORIAL STELE, INTERIOR TABLE, CRATES & MAP STAND
  // =========================================================================
  // Central 2-step Granite Memorial Dais & Towering Bronze-Inlaid Stele (grounded to gy = 0)
  for (let step = 0; step < 2; step += 1) {
    const r = 12 - step * 3;
    const y0 = GRADE + 1 + step * 3;
    for (let y = y0; y <= y0 + 2; y += 1) {
      for (let z = MIDZ - r; z <= MIDZ + r; z += 1) {
        for (let x = MID - r; x <= MID + r; x += 1) {
          const isTrim = y === y0 + 2 && (Math.abs(x - MID) === r || Math.abs(z - MIDZ) === r);
          g.set(x, y, z, isTrim ? BRONZE_AGED : STONE_DARK, isTrim ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }
  for (let y = GRADE + 7; y <= GRADE + 52; y += 1) {
    const hw = y < GRADE + 38 ? 5 : y < GRADE + 46 ? 4 : Math.max(1, 4 - ((y - (GRADE + 46)) >> 1));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        const isPlaque = (Math.abs(dx) <= 2 && Math.abs(dz) === hw && y >= GRADE + 16 && y <= GRADE + 34) ||
          (Math.abs(dz) <= 2 && Math.abs(dx) === hw && y >= GRADE + 16 && y <= GRADE + 34);
        g.set(MID + dx, y, MIDZ + dz, isPlaque ? BRONZE_AGED : STONE_LIGHT, isPlaque ? 'forged_metal' : 'ashlar');
      }
    }
  }
  // Eternal-vigil glowing memorial lantern atop the stele
  for (let y = GRADE + 53; y <= GRADE + 56; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        g.set(MID + dx, y, MIDZ + dz, VIGIL_GLOW, 'emissive_lamp');
      }
    }
  }

  // Inscribed Stone Table (x = MID+22..MID+44, z = MIDZ-8..MIDZ+8)
  for (let y = GRADE + 1; y <= GRADE + 11; y += 1) {
    for (let z = MIDZ - 8; z <= MIDZ + 8; z += 1) {
      for (let x = MID + 22; x <= MID + 44; x += 1) {
        const isTop = y >= GRADE + 9;
        const isPed = Math.abs(x - (MID + 33)) <= 6 && Math.abs(z - MIDZ) <= 4;
        if (isTop || isPed) g.set(x, y, z, isTop ? STONE_LIGHT : STONE_DARK, 'ashlar');
      }
    }
  }
  if (detail) {
    // Old Expedition Map Stand along East interior wall
    for (let y = GRADE + 1; y <= GRADE + 22; y += 1) {
      for (let z = MIDZ - 8; z <= MIDZ + 8; z += 1) {
        if (y >= GRADE + 10 && y <= GRADE + 20) {
          g.set(B - 10, y, z, y === GRADE + 10 || y === GRADE + 20 ? TIMBER_DARK : PLASTER_AGED, y === GRADE + 10 || y === GRADE + 20 ? 'timber' : 'plaster');
        } else if (z === MIDZ - 7 || z === MIDZ + 7) {
          g.set(B - 10, y, z, TIMBER_DARK, 'timber');
        }
      }
    }
    // Campaign wooden supply crates in South-West corner
    for (const [cx, cz] of [[A + 14, D_WALL - 18], [A + 26, D_WALL - 16]]) {
      for (let y = GRADE + 1; y <= GRADE + 10; y += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          for (let dx = -4; dx <= 4; dx += 1) {
            const isStrap = Math.abs(dx) === 4 && Math.abs(dz) === 4;
            g.set(cx + dx, y, cz + dz, isStrap ? IRON_WEATHERED : TIMBER_WARM, isStrap ? 'forged_metal' : 'timber');
          }
        }
      }
    }
  }

  // Eternal-Vigil Copper Lanterns around exterior & interior
  placeVigilLantern(g, PORCH_X0 + 2, GRADE + 30, PORCH_Z1 + 1, 'z', 1, BRONZE_AGED, VIGIL_GLOW);
  placeVigilLantern(g, PORCH_X1 - 2, GRADE + 30, PORCH_Z1 + 1, 'z', 1, BRONZE_AGED, VIGIL_GLOW);
  placeVigilLantern(g, A + 38, GRADE + 34, C - 4, 'z', -1, BRONZE_AGED, VIGIL_GLOW);
  placeVigilLantern(g, B - 38, GRADE + 34, C - 4, 'z', -1, BRONZE_AGED, VIGIL_GLOW);
  placeVigilLantern(g, A - 4, GRADE + 34, MIDZ, 'x', -1, BRONZE_AGED, VIGIL_GLOW);
  placeVigilLantern(g, B + 4, GRADE + 34, MIDZ, 'x', 1, BRONZE_AGED, VIGIL_GLOW);

  // =========================================================================
  // 9. FADED EXPEDITION BANNERS, MEMORIAL SILK RIBBONS & WINDBREAK CANVAS (16 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const FADED_CRIMSON = 0x7a3a36;
  const MEMORIAL_SLATE = 0x455363;
  const CANVAS_TAN = 0x998c72;
  const SILK_OCHRE = 0xa18345;

  const clothSpecs = [
    // 4 Corner Flagpole Faded Expedition War Banners (4)
    { axis: 'z', x: A - 8, yTop: 114, z: D_WALL + 10, outDir: 1, w: 8, h: 28, tint: FADED_CRIMSON, phase: 0.2 },
    { axis: 'z', x: B + 8, yTop: 114, z: D_WALL + 10, outDir: 1, w: 8, h: 28, tint: FADED_CRIMSON, phase: 1.1 },
    { axis: 'z', x: A - 8, yTop: 114, z: C - 10, outDir: -1, w: 8, h: 28, tint: MEMORIAL_SLATE, phase: 0.6 },
    { axis: 'z', x: B + 8, yTop: 114, z: C - 10, outDir: -1, w: 8, h: 28, tint: MEMORIAL_SLATE, phase: 1.8 },

    // Front & Rear Memorial Silk Ribbons flanking entry & relic niche (4)
    { axis: 'z', x: PORCH_X0 + 2, yTop: GRADE + 42, z: PORCH_Z1 + 1, outDir: 1, w: 5, h: 20, tint: SILK_OCHRE, phase: 0.4 },
    { axis: 'z', x: PORCH_X1 - 2, yTop: GRADE + 42, z: PORCH_Z1 + 1, outDir: 1, w: 5, h: 20, tint: SILK_OCHRE, phase: 1.5 },
    { axis: 'z', x: MID + 4, yTop: PLATE - 10, z: C - 4, outDir: -1, w: 5, h: 22, tint: SILK_OCHRE, phase: 0.9 },
    { axis: 'z', x: MID + 28, yTop: PLATE - 10, z: C - 4, outDir: -1, w: 5, h: 22, tint: SILK_OCHRE, phase: 2.1 },

    // West & East Exterior Windbreak Canvas Curtains (4)
    { axis: 'x', x: A - 4, yTop: PLATE - 10, z: C + 12, outDir: -1, w: 6, h: 22, tint: CANVAS_TAN, phase: 0.3 },
    { axis: 'x', x: A - 4, yTop: PLATE - 10, z: D_WALL - 12, outDir: -1, w: 6, h: 22, tint: CANVAS_TAN, phase: 1.4 },
    { axis: 'x', x: B + 4, yTop: PLATE - 10, z: C + 12, outDir: 1, w: 6, h: 22, tint: CANVAS_TAN, phase: 0.7 },
    { axis: 'x', x: B + 4, yTop: PLATE - 10, z: D_WALL - 12, outDir: 1, w: 6, h: 22, tint: CANVAS_TAN, phase: 2.0 },

    // Interior Windbreak Canvas Drapes & Memorial Banners (4)
    { axis: 'z', x: MID - 8, yTop: GRADE + 38, z: D_WALL - 6, outDir: -1, w: 8, h: 26, tint: CANVAS_TAN, phase: 0.5 },
    { axis: 'z', x: MID + 8, yTop: GRADE + 38, z: D_WALL - 6, outDir: -1, w: 8, h: 26, tint: CANVAS_TAN, phase: 1.6 },
    { axis: 'x', x: MID - 18, yTop: GRADE + 44, z: C + 26, outDir: 1, w: 10, h: 28, tint: FADED_CRIMSON, phase: 0.8 },
    { axis: 'x', x: MID - 18, yTop: GRADE + 44, z: D_WALL - 26, outDir: 1, w: 10, h: 28, tint: MEMORIAL_SLATE, phase: 2.2 },
  ];

  for (let i = 4; i < clothSpecs.length; i += 1) {
    const c = clothSpecs[i];
    placeCurtainRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, IRON_WEATHERED);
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
    culture: 'deepwell_expedition_memorial',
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

    h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_memorial_camp_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
  }),
  Object.freeze({
    id: 'sock_memorial_camp_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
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
      id: 'expedition_memorial_camp_station',
      kind: 'station',
      domain: 'memorial_camp',
      socket: 'sock_memorial_camp_station',
      at: Object.freeze([0, 0.9, 0.8]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,7.5,8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"expedition_memorial_stele_sanctuary","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":2.6,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"expedition_memorial_stele_sanctuary"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"expedition_memorial_stele_sanctuary","floorId":0,"kind":"hall","x":-1.9105,"z":0,"hx":2.2895,"hz":2.6,"floorY":0,"ceiling":4.5},{"roomId":"expedition_memorial_stele_sanctuary_alcove","floorId":0,"floorY":0,"ceiling":4.5,"kind":"alcove","x":2.4145,"z":0,"hx":1.7855,"hz":2.6}],"connectors":[{"id":"door_alt_expedition_memorial_stele_sanctuary_alcove","kind":"doorway","from":"expedition_memorial_stele_sanctuary","to":"expedition_memorial_stele_sanctuary_alcove","points":[[-0.5368,0,0],[1.3432,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.9105,0,0]},{"id":"expedition_memorial_stele_sanctuary_alcove_target","kind":"room","at":[2.4145,0,0]}],"parts":[{"id":"finish_trim","roomId":"expedition_memorial_stele_sanctuary"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
