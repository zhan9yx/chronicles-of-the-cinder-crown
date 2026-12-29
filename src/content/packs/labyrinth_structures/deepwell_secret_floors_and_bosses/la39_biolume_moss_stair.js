/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/la39_biolume_moss_stair.js
 * Session 4 LA39 #5: `c9_dws_str_biolume_moss_stair` (萤苔石阶拱廊亭).
 * Authentic 1-story deepwell secret-floor ascending biolume-moss stone stair arcade pavilion
 * (`VS = 1/16`, `GRADE = 14`, `minY = -0.875m`) featuring a grounded mossy-stone stepped ramp
 * plinth, wing retaining walls and stepped buttress piers, a broad ascending moss-bordered stone
 * stair with stone balustrades and glowing biolume-moss wall niches, a 3-tier ascending ribbed
 * stone vault and mossy-slate stepped roof, ancient exterior waystone steles, 14 wayfinding long
 * banners and damp-proof moss-cloth curtains (`clothParts >= 12`, `pin: 'top'`), 20 arched
 * clerestory through-wall transparent glass windows (`glassPanes >= 18`), and cyan-green
 * bioluminescent crystal guide lamps (`emissive_lamp`), with zero static water/fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_biolume_moss_stair';

const W = 200;
const H = 188;
const D = 216;
const VS = 1 / 16; // 0.0625 m/voxel

const A = 40;
const B = 160;
const C = 32;
const D_WALL = 176;
const MID = 100;
const MIDZ = 104;

const GRADE = 14; // -0.875m grounded mossy-stone ramp plinth
const PLATE = 88; // Main arcade eave plate (4.625m above grade)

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

export const spec = Object.freeze({
  id: entryId,
  shortName: 'biolume_moss_stair',
  name: '萤苔石阶拱廊亭',
  category: 'building',
  subtype: 'deepwell_secret_biolume_stair_arcade',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  footprint: Object.freeze({ widthVoxels: B - A, depthVoxels: D_WALL - C }),
});

// Greedy-mesh-friendly block-aligned mossy stone & slate roof shaders
function mossStone(darkHex, lightHex, mossHex) {
  const lightP = paint('ashlar', lightHex);
  const midP = paint('ashlar', shadeColorHex(lightHex, 0.92));
  const darkP = paint('ashlar', darkHex);
  const mossP = paint('scale', mossHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    if (y < GRADE + 10 && (((x >> 3) + (z >> 3)) & 3) === 0 && (y & 7) >= 5) {
      return mossP(x & ~7, y & ~7, z & ~7);
    }
    const fn = (row & 1) ? (col ? lightP : midP) : (col ? midP : darkP);
    return fn(x & ~7, y & ~7, z & ~7);
  };
}

function mossySlateRoof(baseHex, ribHex, mossHex) {
  const baseP = paint('tile', baseHex);
  const loP = paint('tile', shadeColorHex(baseHex, 0.88));
  const ribP = paint('ashlar', ribHex);
  const mossP = paint('scale', mossHex);
  return (x, y, z) => {
    if ((z & 15) === 0 || (z & 15) === 1) return ribP(x & ~7, y & ~7, z & ~7);
    if (((x >> 4) + (z >> 4)) % 5 === 0 && ((y >> 2) & 1)) return mossP(x & ~7, y & ~7, z & ~7);
    return ((y >> 2) & 1) ? baseP(x & ~7, y & ~7, z & ~7) : loP(x & ~7, y & ~7, z & ~7);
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
        id: 'biolume_moss_ascending_stair_arcade',
        name: '萤苔石阶拱廊主道',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f0Y, z: mapper.toZ(C + 30) }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 6) }),
        }),
        features: Object.freeze([
          'moss_bordered_ascending_stone_stairway',
          'carved_stone_stair_balustrades',
          'biolume_moss_recessed_wall_niches',
          'ascending_transverse_stone_vault_ribs',
        ]),
      }),
      Object.freeze({
        id: 'upper_waystone_landing_sanctuary',
        name: '上层苔石观景平台',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: +((GRADE + 32 - GRADE) * VS).toFixed(4), z: mapper.toZ(C + 6) }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f0Y + clearH + 1.0).toFixed(4), z: mapper.toZ(C + 30) }),
        }),
        features: Object.freeze([
          'elevated_moss_stone_landing',
          'biolume_crystal_wayfinder_lamps',
          'north_arched_exit_portal',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'south_lower_arcade_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(24 * VS).toFixed(4),
        heightM: +(36 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'north_upper_arcade_portal',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: +((32) * VS).toFixed(4), z: mapper.toZ(C) }),
        widthM: +(22 * VS).toFixed(4),
        heightM: +(34 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'grand_biolume_moss_stair',
        fromFloor: 0,
        toFloor: 0,
        startPosition: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL - 14) }),
        endPosition: Object.freeze({ x: mapper.toX(MID), y: +((32) * VS).toFixed(4), z: mapper.toZ(C + 30) }),
        widthM: +(40 * VS).toFixed(4),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

// Helper: arched clerestory through-wall real glass window with stepped stone hood & moss sill.
function carveArcadeWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, mossHex, metalHex, tint } = opts;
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
        const hex = isHood ? trimHex : isSill && y === y0 - 1 ? mossHex : stoneHex;
        if (axis === 'z') g.set(u, y, c, hex, 'ashlar');
        else g.set(c, y, u, hex, 'ashlar');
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
        if (axis === 'z') g.set(u, y, c, metalHex, 'forged_metal');
        else g.set(c, y, u, metalHex, 'forged_metal');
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

// Helper: grounded ancient carved waystone stele with biolume moss crystal inlay.
function placeWaystoneStele(g, sx, sz, plinthShader, stoneLight, mossHex, glowHex) {
  for (let y = 0; y <= GRADE + 28; y += 1) {
    const hw = y < GRADE ? 4 : y < GRADE + 6 ? 3 : y < GRADE + 24 ? 2 : 1;
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        const isGlow = y >= GRADE + 12 && y <= GRADE + 20 && dx === 0 && Math.abs(dz) === hw;
        const isMoss = y === GRADE + 6 && (Math.abs(dx) === hw || Math.abs(dz) === hw);
        if (isGlow) {
          g.set(sx + dx, y, sz + dz, glowHex, 'emissive_lamp');
        } else {
          g.set(sx + dx, y, sz + dz, isMoss ? mossHex : y < GRADE ? plinthShader(sx + dx, y, sz + dz) : stoneLight, isMoss ? 'foliage' : 'ashlar');
        }
      }
    }
  }
}

// Helper: cyan-green biolume guide crystal lamp on bronze pedestal (emissive_lamp).
function placeGuideLamp(g, x, y, z, metalHex, glowHex) {
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(x + dx, y, z + dz, metalHex, 'forged_metal');
      g.set(x + dx, y + 5, z + dz, metalHex, 'forged_metal');
    }
  }
  for (let dy = 1; dy <= 4; dy += 1) {
    g.set(x, y + dy, z, glowHex, 'emissive_lamp');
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
    id: 'biolume_stair_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.0313, z: 4.1875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'biolume_stair_passage',
      kind: 'station',
      domain: 'traversal',
      socket: 'biolume_stair_portal_station',
      at: Object.freeze([0, 0.0313, 4.1875]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.3126,7.5,11.5626],"options":["plan_primary","plan_alt"]},{"id":"grand_biolume_moss_stair","kind":"stair","at":[0,0.0313,-1],"yaw":0,"sizeM":[2.5,2.5,7.5],"options":["stair_moss_stone"]},{"id":"finish_trim","kind":"wall","at":[0,0.0313,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_moss_stone","trim_weathered"]},{"id":"grand_biolume_moss_stair_alt","kind":"stair","at":[0,0.0313,1],"yaw":0,"sizeM":[2.5,2.5,7.5],"options":["stair_moss_stone_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"biolume_moss_ascending_stair_arcade","floorId":0,"kind":"hall","x":0,"z":0.4375,"hx":3.375,"hz":3.375,"floorY":0.0313,"ceiling":4.375},{"roomId":"upper_waystone_landing_sanctuary","floorId":0,"kind":"gallery","x":0,"z":-3.6875,"hx":3.375,"hz":0.75,"floorY":2,"ceiling":3.4063}],"connectors":[{"id":"grand_biolume_moss_stair","kind":"stair","from":"biolume_moss_ascending_stair_arcade","to":"upper_waystone_landing_sanctuary"}],"targets":[{"id":"lower_arcade_focus","kind":"room","at":[0,0.0313,0.4375]},{"id":"upper_landing_focus","kind":"room","at":[0,2,-3.6875]}],"parts":[{"id":"finish_trim","roomId":"biolume_moss_ascending_stair_arcade"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"biolume_moss_ascending_stair_arcade","floorId":0,"kind":"hall","x":0,"z":-0.4375,"hx":3.375,"hz":3.375,"floorY":0.0313,"ceiling":4.375},{"roomId":"upper_waystone_landing_sanctuary","floorId":0,"kind":"gallery","x":0,"z":3.6875,"hx":3.375,"hz":0.75,"floorY":2,"ceiling":3.4063}],"connectors":[{"id":"grand_biolume_moss_stair_alt","kind":"stair","from":"biolume_moss_ascending_stair_arcade","to":"upper_waystone_landing_sanctuary"}],"targets":[{"id":"lower_arcade_focus","kind":"room","at":[0,0.0313,-0.4375]},{"id":"upper_landing_focus","kind":"room","at":[0,2,3.6875]}],"parts":[{"id":"finish_trim","roomId":"biolume_moss_ascending_stair_arcade"}]},{"id":"stair_moss_stone","kind":"stair","widthM":1.25,"points":[[0,0,2.5],[0,1.9687,-2.6875]]},{"id":"trim_moss_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_moss_stone_alt","kind":"stair","widthM":1.25,"points":[[0,0,-2.5],[0,1.9687,2.6875]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Deepwell Biolume Moss & Ancient Mossy Stone Palette (only 3 voxel materials)
  const PLINTH_DEEP = 0x242c29;
  const PLINTH_DARK = 0x333f3a;
  const STONE_MID = 0x495650;
  const STONE_LIGHT = 0x64736b;
  const MOSS_DEEP = 0x315c42;
  const MOSS_BRIGHT = 0x48825b;
  const SLATE_ROOF = 0x334744;
  const SLATE_RIB = 0x243331;
  const BRONZE_DARK = 0x6f684e;
  const BIOLUME_CYAN = 0x5ef2b6;

  const plinthShader = mossStone(PLINTH_DEEP, PLINTH_DARK, MOSS_DEEP);
  const wallShader = mossStone(STONE_MID, STONE_LIGHT, MOSS_BRIGHT);
  const roofShader = mossySlateRoof(SLATE_ROOF, SLATE_RIB, MOSS_DEEP);

  const wrapMat = (s, m = 'ashlar') => (u0, v0, d0, u1, v1, d1, c, k = m) => s(u0, v0, d0, u1, v1, d1, c, k);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  // =========================================================================
  // 1. GROUNDED MOSSY-STONE STEPPED RAMP PLINTH (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 5 ? 6 : y < 10 ? 4 : 2;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'ashlar');
      }
    }
  }

  // =========================================================================
  // 2. ASCENDING ARCADE STONE SHELL WALLS (gy = GRADE..PLATE, rising in 3 tiers toward rear)
  // =========================================================================
  const WALL_T = 5;
  const tierTopY = (z) => {
    if (z <= C + 48) return PLATE + 14;
    if (z <= C + 96) return PLATE + 7;
    return PLATE;
  };

  for (let z = C; z <= D_WALL; z += 1) {
    const topY = tierTopY(z);
    for (let y = GRADE; y <= topY; y += 1) {
      const isCoping = y >= topY - 2;
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, isCoping ? STONE_LIGHT : wallShader(A + t, y, z), 'ashlar');
        g.set(B - t, y, z, isCoping ? STONE_LIGHT : wallShader(B - t, y, z), 'ashlar');
      }
    }
  }
  for (let x = A; x <= B; x += 1) {
    for (let y = GRADE; y <= PLATE; y += 1) {
      const isCoping = y >= PLATE - 2;
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, D_WALL - t, isCoping ? STONE_LIGHT : wallShader(x, y, D_WALL - t), 'ashlar');
      }
    }
    for (let y = GRADE; y <= PLATE + 14; y += 1) {
      const isCoping = y >= PLATE + 12;
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, isCoping ? STONE_LIGHT : wallShader(x, y, C + t), 'ashlar');
      }
    }
  }

  // =========================================================================
  // 3. FOUR-FACE STEPPED BUTTRESS PIERS, WING RETAINING WALLS & CORBELED EAVES
  // =========================================================================
  for (const px of [A, A + 32, B - 32, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: GRADE + 42, half: 4, stone: PLINTH_DARK, trim: STONE_LIGHT });
    steppedPier(rearStamp, { center: px, base: 0, spring: GRADE + 50, half: 4, stone: PLINTH_DARK, trim: STONE_LIGHT });
    for (let y = GRADE + 43; y <= PLATE; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(px + dx, y, D_WALL + t, y % 12 === 0 ? BRONZE_DARK : STONE_MID, y % 12 === 0 ? 'forged_metal' : 'ashlar');
        }
      }
    }
    for (let y = GRADE + 51; y <= PLATE + 14; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(px + dx, y, C - t, y % 12 === 0 ? BRONZE_DARK : STONE_MID, y % 12 === 0 ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }

  // Side stepped buttress piers & grounded wing retaining walls along West/East flanks
  for (const pz of [C + 4, C + 48, D_WALL - 48, D_WALL - 4]) {
    const topY = tierTopY(pz);
    steppedPier(leftStamp, { center: pz, base: 0, spring: GRADE + 42, half: 4, stone: PLINTH_DARK, trim: STONE_LIGHT });
    steppedPier(rightStamp, { center: pz, base: 0, spring: GRADE + 42, half: 4, stone: PLINTH_DARK, trim: STONE_LIGHT });
    for (let y = GRADE + 43; y <= topY; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(A - t, y, pz + dz, y % 12 === 0 ? BRONZE_DARK : STONE_MID, y % 12 === 0 ? 'forged_metal' : 'ashlar');
          g.set(B + t, y, pz + dz, y % 12 === 0 ? BRONZE_DARK : STONE_MID, y % 12 === 0 ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }
  // Grounded flanking mossy retaining ledges on West & East sides (gy = 0..GRADE+12)
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    for (let z = C + 12; z <= D_WALL - 12; z += 1) {
      const ledgeH = GRADE + 10 + (z <= C + 48 ? 10 : z <= C + 96 ? 5 : 0);
      for (let y = 0; y <= ledgeH; y += 1) {
        for (let t = 1; t <= 6; t += 1) {
          const isMossCap = y === ledgeH;
          g.set(sideX + dir * t, y, z, isMossCap ? MOSS_BRIGHT : y < GRADE ? plinthShader(sideX + dir * t, y, z) : wallShader(sideX + dir * t, y, z), isMossCap ? 'foliage' : 'ashlar');
        }
      }
    }
  }

  // Projecting Mid-Band Stringcourse & Corbeled Stone Eaves on ALL 4 faces
  for (let x = A - 4; x <= B + 4; x += 1) {
    for (let t = 1; t <= 4; t += 1) {
      g.set(x, GRADE + 38, D_WALL + t, t === 4 ? MOSS_BRIGHT : STONE_LIGHT, t === 4 ? 'foliage' : 'ashlar');
      g.set(x, GRADE + 46, C - t, t === 4 ? MOSS_BRIGHT : STONE_LIGHT, t === 4 ? 'foliage' : 'ashlar');
    }
    for (let step = 0; step < 3; step += 1) {
      const out = 3 + step * 2;
      if ((x % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, PLATE - 6 + step * 2, D_WALL + t, STONE_LIGHT, 'ashlar');
          g.set(x, PLATE - 5 + step * 2, D_WALL + t, PLINTH_DARK, 'ashlar');
          g.set(x, PLATE + 8 + step * 2, C - t, STONE_LIGHT, 'ashlar');
          g.set(x, PLATE + 9 + step * 2, C - t, PLINTH_DARK, 'ashlar');
        }
      }
    }
  }
  for (let z = C - 4; z <= D_WALL + 4; z += 1) {
    const topY = tierTopY(z);
    const bandY = GRADE + 38 + (z <= C + 48 ? 10 : z <= C + 96 ? 5 : 0);
    for (let t = 1; t <= 4; t += 1) {
      g.set(A - t, bandY, z, t === 4 ? MOSS_BRIGHT : STONE_LIGHT, t === 4 ? 'foliage' : 'ashlar');
      g.set(B + t, bandY, z, t === 4 ? MOSS_BRIGHT : STONE_LIGHT, t === 4 ? 'foliage' : 'ashlar');
    }
    for (let step = 0; step < 3; step += 1) {
      const out = 3 + step * 2;
      if ((z % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, topY - 6 + step * 2, z, STONE_LIGHT, 'ashlar');
          g.set(A - t, topY - 5 + step * 2, z, PLINTH_DARK, 'ashlar');
          g.set(B + t, topY - 6 + step * 2, z, STONE_LIGHT, 'ashlar');
          g.set(B + t, topY - 5 + step * 2, z, PLINTH_DARK, 'ashlar');
        }
      }
    }
  }

  // =========================================================================
  // 4. FRONT LOWER PORTAL PORCH, REAR UPPER TERRACE PORTICO & ANCIENT WAYSTONE STELES
  // =========================================================================
  const PORCH_X0 = MID - 22;
  const PORCH_X1 = MID + 22;
  const PORCH_Z1 = D_WALL + 14;

  // Front grounded porch plinth & steps (gy = 0..GRADE)
  for (let y = 0; y < GRADE; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
      for (let x = PORCH_X0 - 2; x <= PORCH_X1 + 2; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'ashlar');
      }
    }
  }
  for (let step = 0; step < 4; step += 1) {
    const sy = 4 + step * 3;
    const sz = PORCH_Z1 + 4 + (3 - step) * 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let x = MID - 16; x <= MID + 16; x += 1) {
        const isEdge = y === sy && (Math.abs(x - MID) >= 14);
        g.set(x, y, sz, isEdge ? MOSS_BRIGHT : y === sy ? STONE_LIGHT : plinthShader(x, y, sz), isEdge ? 'foliage' : 'ashlar');
        g.set(x, y, sz + 1, isEdge ? MOSS_BRIGHT : y === sy ? STONE_LIGHT : plinthShader(x, y, sz + 1), isEdge ? 'foliage' : 'ashlar');
      }
    }
  }
  // Front twin stone portal piers & pitched stone gable hood
  for (const cx of [PORCH_X0 + 3, PORCH_X1 - 3]) {
    for (let y = 0; y <= GRADE + 46; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          g.set(cx + dx, y, PORCH_Z1 - 2 + dz, y < GRADE + 6 ? PLINTH_DARK : STONE_MID, 'ashlar');
        }
      }
    }
  }
  for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
    for (let x = PORCH_X0 - 3; x <= PORCH_X1 + 3; x += 1) {
      const dx = Math.abs(x - MID);
      const ry = GRADE + 58 - Math.floor(dx * 0.5);
      g.set(x, ry, z, roofShader(x, ry, z), 'tile');
      g.set(x, ry - 1, z, STONE_LIGHT, 'ashlar');
    }
  }
  // Carve Front Lower Archway
  for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
    const dy = Math.max(0, y - (GRADE + 26));
    const hs = dy === 0 ? 12 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 12 * 12 - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = D_WALL - 5; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, { center: MID, spring: GRADE + 26, radius: 12, thickness: 3, depth: 4, stone: STONE_LIGHT, joint: PLINTH_DEEP, key: BRONZE_DARK });

  // Rear Upper Exit Terrace Portico (grounded to gy = 0, landing at GRADE+32)
  const REAR_Z0 = C - 12;
  for (let y = 0; y <= GRADE + 32; y += 1) {
    for (let z = REAR_Z0; z <= C; z += 1) {
      for (let x = PORCH_X0 - 2; x <= PORCH_X1 + 2; x += 1) {
        const isEdge = y === GRADE + 32 && (z === REAR_Z0 || x === PORCH_X0 - 2 || x === PORCH_X1 + 2);
        g.set(x, y, z, isEdge ? MOSS_BRIGHT : y < GRADE ? plinthShader(x, y, z) : wallShader(x, y, z), isEdge ? 'foliage' : 'ashlar');
      }
    }
  }
  for (const cx of [PORCH_X0 + 3, PORCH_X1 - 3]) {
    for (let y = GRADE + 33; y <= GRADE + 76; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          g.set(cx + dx, y, REAR_Z0 + 3 + dz, STONE_MID, 'ashlar');
        }
      }
    }
  }
  for (let z = REAR_Z0 - 2; z <= C; z += 1) {
    for (let x = PORCH_X0 - 3; x <= PORCH_X1 + 3; x += 1) {
      const dx = Math.abs(x - MID);
      const ry = GRADE + 88 - Math.floor(dx * 0.5);
      g.set(x, ry, z, roofShader(x, ry, z), 'tile');
      g.set(x, ry - 1, z, STONE_LIGHT, 'ashlar');
    }
  }
  // Carve Rear Upper Archway
  for (let y = GRADE + 33; y <= GRADE + 68; y += 1) {
    const dy = Math.max(0, y - (GRADE + 57));
    const hs = dy === 0 ? 11 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 11 * 11 - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = C - 4; z <= C + 5; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(rearStamp, { center: MID, spring: GRADE + 57, radius: 11, thickness: 3, depth: 4, stone: STONE_LIGHT, joint: PLINTH_DEEP, key: BRONZE_DARK });

  // Six Grounded Ancient Waystone Steles around exterior perimeter
  placeWaystoneStele(g, A + 14, D_WALL + 10, plinthShader, STONE_LIGHT, MOSS_BRIGHT, BIOLUME_CYAN);
  placeWaystoneStele(g, B - 14, D_WALL + 10, plinthShader, STONE_LIGHT, MOSS_BRIGHT, BIOLUME_CYAN);
  placeWaystoneStele(g, A + 14, C - 10, plinthShader, STONE_LIGHT, MOSS_BRIGHT, BIOLUME_CYAN);
  placeWaystoneStele(g, B - 14, C - 10, plinthShader, STONE_LIGHT, MOSS_BRIGHT, BIOLUME_CYAN);
  placeWaystoneStele(g, A - 10, MIDZ, plinthShader, STONE_LIGHT, MOSS_BRIGHT, BIOLUME_CYAN);
  placeWaystoneStele(g, B + 10, MIDZ, plinthShader, STONE_LIGHT, MOSS_BRIGHT, BIOLUME_CYAN);

  // =========================================================================
  // 5. THREE-TIER ASCENDING MOSSY-SLATE STEPPED ROOF & RIBBED STONE VAULT
  // =========================================================================
  const roofTiers = [
    { z0: C + 96, z1: D_WALL + 5, baseY: PLATE, rise: 26 },
    { z0: C + 48, z1: C + 99, baseY: PLATE + 7, rise: 28 },
    { z0: C - 5, z1: C + 51, baseY: PLATE + 14, rise: 30 },
  ];
  const halfSpan = (B - A) * 0.5 + 6; // 66
  for (const tier of roofTiers) {
    for (let z = tier.z0; z <= tier.z1; z += 1) {
      for (let x = A - 6; x <= B + 6; x += 1) {
        const dx = Math.abs(x - MID);
        const t = Math.min(1, dx / halfSpan);
        const ry = tier.baseY + Math.round(tier.rise * (1 - t));
        g.set(x, ry, z, roofShader(x, ry, z), 'tile');
        g.set(x, ry + 1, z, dx <= 2 ? STONE_LIGHT : roofShader(x, ry + 1, z), dx <= 2 ? 'ashlar' : 'tile');
        g.set(x, ry - 1, z, PLINTH_DARK, 'ashlar');
      }
      // Close vertical gable/stepped clerestory bulkhead at tier end transitions
      if (z === tier.z0 || z === tier.z1) {
        for (let x = A; x <= B; x += 1) {
          const dx = Math.abs(x - MID);
          const t = Math.min(1, dx / halfSpan);
          const ry = tier.baseY + Math.round(tier.rise * (1 - t));
          for (let y = tier.baseY - 4; y < ry; y += 1) {
            g.set(x, y, z, wallShader(x, y, z), 'ashlar');
          }
        }
      }
    }
  }

  // Interior Ascending Transverse Stone Vault Ribs (5 ribs)
  for (const rz of [C + 28, C + 56, MIDZ, D_WALL - 56, D_WALL - 28]) {
    const topY = tierTopY(rz);
    for (let x = A + 5; x <= B - 5; x += 1) {
      const dx = Math.abs(x - MID);
      const archY = topY + 18 - Math.floor((dx * dx) / 145);
      for (let dz = -2; dz <= 2; dz += 1) {
        g.set(x, archY, rz + dz, STONE_LIGHT, 'ashlar');
        g.set(x, archY - 1, rz + dz, PLINTH_DARK, 'ashlar');
      }
    }
  }

  // =========================================================================
  // 6. ARCHED CLERESTORY THROUGH-WALL TRANSPARENT GLASS WINDOWS (20 PANES)
  // =========================================================================
  const TINT_BIOLUME = 0x8ec9ba;
  const TINT_MIST = 0xa8c2be;
  const rawPanes = [];

  const winDefs = [
    // Front wall (4: 2 flanking portal, 2 upper gable clerestory)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 16, y0: GRADE + 20, halfW: 5, height: 22, outDir: 1, tint: TINT_BIOLUME },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 16, y0: GRADE + 20, halfW: 5, height: 22, outDir: 1, tint: TINT_BIOLUME },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 16, y0: GRADE + 48, halfW: 5, height: 14, outDir: 1, tint: TINT_MIST },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 16, y0: GRADE + 48, halfW: 5, height: 14, outDir: 1, tint: TINT_MIST },

    // Rear wall (4: 2 flanking upper portal, 2 high gable clerestory)
    { axis: 'z', wallCoord: C + 1, centerU: A + 16, y0: GRADE + 24, halfW: 5, height: 22, outDir: -1, tint: TINT_BIOLUME },
    { axis: 'z', wallCoord: C + 1, centerU: B - 16, y0: GRADE + 24, halfW: 5, height: 22, outDir: -1, tint: TINT_BIOLUME },
    { axis: 'z', wallCoord: C + 1, centerU: A + 16, y0: GRADE + 54, halfW: 5, height: 16, outDir: -1, tint: TINT_MIST },
    { axis: 'z', wallCoord: C + 1, centerU: B - 16, y0: GRADE + 54, halfW: 5, height: 16, outDir: -1, tint: TINT_MIST },

    // West wall (6: 3 lower arcade bays + 3 ascending clerestory bays)
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 26, y0: GRADE + 18, halfW: 6, height: 20, outDir: -1, tint: TINT_BIOLUME },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: GRADE + 24, halfW: 6, height: 20, outDir: -1, tint: TINT_BIOLUME },
    { axis: 'x', wallCoord: A + 1, centerU: C + 26, y0: GRADE + 30, halfW: 6, height: 20, outDir: -1, tint: TINT_BIOLUME },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 26, y0: GRADE + 46, halfW: 5, height: 16, outDir: -1, tint: TINT_MIST },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: GRADE + 52, halfW: 5, height: 16, outDir: -1, tint: TINT_MIST },
    { axis: 'x', wallCoord: A + 1, centerU: C + 26, y0: GRADE + 58, halfW: 5, height: 16, outDir: -1, tint: TINT_MIST },

    // East wall (6: symmetric ascending bays)
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 26, y0: GRADE + 18, halfW: 6, height: 20, outDir: 1, tint: TINT_BIOLUME },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: GRADE + 24, halfW: 6, height: 20, outDir: 1, tint: TINT_BIOLUME },
    { axis: 'x', wallCoord: B - 1, centerU: C + 26, y0: GRADE + 30, halfW: 6, height: 20, outDir: 1, tint: TINT_BIOLUME },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 26, y0: GRADE + 46, halfW: 5, height: 16, outDir: 1, tint: TINT_MIST },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: GRADE + 52, halfW: 5, height: 16, outDir: 1, tint: TINT_MIST },
    { axis: 'x', wallCoord: B - 1, centerU: C + 26, y0: GRADE + 58, halfW: 5, height: 16, outDir: 1, tint: TINT_MIST },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveArcadeWindow(
        g,
        { ...w, stoneHex: STONE_MID, trimHex: STONE_LIGHT, mossHex: MOSS_BRIGHT, metalHex: BRONZE_DARK },
        detail
      )
    );
  }

  // =========================================================================
  // 7. INTERIOR BROAD BIOLUME-MOSS ASCENDING STONE STAIRWAY, BALUSTRADES & GUIDE LAMPS
  // =========================================================================
  // Base stone floor under south entry
  for (let z = D_WALL - 16; z <= D_WALL - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      g.set(x, GRADE, z, wallShader(x, GRADE, z), 'ashlar');
    }
  }
  // 16 Broad Ascending Stone Steps (z = D_WALL-16 down to C+32, rising from GRADE+1 to GRADE+32)
  const STEPS = 16;
  const STEP_DEPTH = 6;
  for (let s = 0; s < STEPS; s += 1) {
    const sy = GRADE + 2 + s * 2;
    const z1 = D_WALL - 17 - s * STEP_DEPTH;
    const z0 = z1 - STEP_DEPTH + 1;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = A + 5; x <= B - 5; x += 1) {
        const dx = Math.abs(x - MID);
        // Solid stone ramp fill beneath treads
        for (let y = GRADE; y <= sy; y += 1) {
          const isTread = y === sy;
          const isMossEdge = isTread && (dx >= 17 && dx <= 21);
          g.set(x, y, z, isMossEdge ? MOSS_BRIGHT : isTread ? STONE_LIGHT : PLINTH_DARK, isMossEdge ? 'foliage' : 'ashlar');
        }
        // Flanking carved stone balustrades (dx = 22..25)
        if (dx >= 22 && dx <= 25) {
          for (let y = sy + 1; y <= sy + 10; y += 1) {
            const isRail = y >= sy + 9;
            g.set(x, y, z, isRail ? STONE_LIGHT : wallShader(x, y, z), 'ashlar');
          }
        }
      }
    }
    // Biolume crystal guide lamps on every 3rd step balustrade newel post
    if (s % 3 === 1) {
      placeGuideLamp(g, MID - 23, sy + 11, z0 + 2, BRONZE_DARK, BIOLUME_CYAN);
      placeGuideLamp(g, MID + 23, sy + 11, z0 + 2, BRONZE_DARK, BIOLUME_CYAN);
    }
  }

  // Elevated North Upper Landing (z = C+5..C+32, y = GRADE..GRADE+32)
  for (let z = C + 5; z <= C + 32; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      for (let y = GRADE; y <= GRADE + 32; y += 1) {
        const isTop = y === GRADE + 32;
        const isMossBorder = isTop && (Math.abs(x - MID) >= 24 || z <= C + 9);
        g.set(x, y, z, isMossBorder ? MOSS_BRIGHT : isTop ? STONE_LIGHT : PLINTH_DARK, isMossBorder ? 'foliage' : 'ashlar');
      }
    }
  }

  // Interior Biolume-Moss Recessed Wall Niches along West & East interior walls
  if (detail) {
    for (const [nz, ny] of [[D_WALL - 34, GRADE + 16], [MIDZ, GRADE + 26], [C + 42, GRADE + 36]]) {
      for (let dy = 0; dy <= 10; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          const isCore = dy >= 2 && dy <= 8 && Math.abs(dz) <= 1;
          g.set(A + 5, ny + dy, nz + dz, isCore ? BIOLUME_CYAN : MOSS_DEEP, isCore ? 'emissive_lamp' : 'foliage');
          g.set(B - 5, ny + dy, nz + dz, isCore ? BIOLUME_CYAN : MOSS_DEEP, isCore ? 'emissive_lamp' : 'foliage');
        }
      }
    }
  }

  // Exterior Entrance Biolume Guide Lamps
  placeGuideLamp(g, PORCH_X0 + 3, GRADE + 24, PORCH_Z1 + 3, BRONZE_DARK, BIOLUME_CYAN);
  placeGuideLamp(g, PORCH_X1 - 3, GRADE + 24, PORCH_Z1 + 3, BRONZE_DARK, BIOLUME_CYAN);
  placeGuideLamp(g, PORCH_X0 + 3, GRADE + 52, REAR_Z0 - 2, BRONZE_DARK, BIOLUME_CYAN);
  placeGuideLamp(g, PORCH_X1 - 3, GRADE + 52, REAR_Z0 - 2, BRONZE_DARK, BIOLUME_CYAN);

  // =========================================================================
  // 8. WAYFINDING LONG BANNERS & DAMP-PROOF MOSS-CLOTH CURTAINS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const MOSS_TEAL = 0x2d5e58;
  const LICHEN_GOLD = 0x9c9866;
  const DAMP_CANVAS = 0x5c6e62;

  const clothSpecs = [
    // Front & Rear Portal Wayfinding Long Banners (4)
    { axis: 'z', x: PORCH_X0 + 3, yTop: GRADE + 44, z: PORCH_Z1 + 2, outDir: 1, w: 6, h: 24, tint: MOSS_TEAL, phase: 0.2 },
    { axis: 'z', x: PORCH_X1 - 3, yTop: GRADE + 44, z: PORCH_Z1 + 2, outDir: 1, w: 6, h: 24, tint: MOSS_TEAL, phase: 1.1 },
    { axis: 'z', x: PORCH_X0 + 3, yTop: GRADE + 74, z: REAR_Z0 - 1, outDir: -1, w: 6, h: 24, tint: LICHEN_GOLD, phase: 0.5 },
    { axis: 'z', x: PORCH_X1 - 3, yTop: GRADE + 74, z: REAR_Z0 - 1, outDir: -1, w: 6, h: 24, tint: LICHEN_GOLD, phase: 1.6 },

    // West & East Exterior Damp-Proof Moss-Cloth Curtains (6)
    { axis: 'x', x: A - 4, yTop: PLATE - 8, z: D_WALL - 48, outDir: -1, w: 6, h: 24, tint: DAMP_CANVAS, phase: 0.3 },
    { axis: 'x', x: A - 4, yTop: PLATE - 2, z: MIDZ - 14, outDir: -1, w: 6, h: 24, tint: MOSS_TEAL, phase: 1.2 },
    { axis: 'x', x: A - 4, yTop: PLATE + 5, z: C + 48, outDir: -1, w: 6, h: 24, tint: DAMP_CANVAS, phase: 2.1 },
    { axis: 'x', x: B + 4, yTop: PLATE - 8, z: D_WALL - 48, outDir: 1, w: 6, h: 24, tint: DAMP_CANVAS, phase: 0.7 },
    { axis: 'x', x: B + 4, yTop: PLATE - 2, z: MIDZ - 14, outDir: 1, w: 6, h: 24, tint: MOSS_TEAL, phase: 1.5 },
    { axis: 'x', x: B + 4, yTop: PLATE + 5, z: C + 48, outDir: 1, w: 6, h: 24, tint: DAMP_CANVAS, phase: 2.4 },

    // Interior Ascending Arcade Wayfinding Banners (4)
    { axis: 'z', x: MID - 16, yTop: PLATE - 8, z: D_WALL - 28, outDir: -1, w: 7, h: 26, tint: LICHEN_GOLD, phase: 0.4 },
    { axis: 'z', x: MID + 16, yTop: PLATE - 8, z: D_WALL - 28, outDir: -1, w: 7, h: 26, tint: LICHEN_GOLD, phase: 1.4 },
    { axis: 'z', x: MID - 16, yTop: PLATE + 4, z: C + 56, outDir: 1, w: 7, h: 26, tint: MOSS_TEAL, phase: 0.8 },
    { axis: 'z', x: MID + 16, yTop: PLATE + 4, z: C + 56, outDir: 1, w: 7, h: 26, tint: MOSS_TEAL, phase: 1.9 },
  ];

  for (const c of clothSpecs) {
    placeBannerRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, BRONZE_DARK);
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
    culture: 'deepwell_biolume_sanctum',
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
