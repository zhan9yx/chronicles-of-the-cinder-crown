/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/la37_safehouse_ward_stele.js
 * Session 4 LA37 #1: `c6_lab_safehouse_ward_stele` (安全屋护界石碑亭).
 * Authentic 1-story subterranean labyrinth safehouse ward-stele pavilion (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) featuring a grounded stepped altar plinth, thick cut-stone arched colonnade
 * gallery, multi-tiered stepped stone dome with radial bronze ribs and crystal finial, a central
 * towering bronze-inlaid runic ward stele, four corner guardian stone pillars with explorer supply
 * alcoves and benches, 16 hanging ward rune banners and windbreak curtains (`clothParts >= 12`,
 * `pin: 'top'`), 20 arched clerestory and bay transparent glass windows (`glassPanes >= 16`),
 * and cyan-blue crystal ward lanterns (`emissive_lamp`).
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_lab_safehouse_ward_stele';

const VS = 1 / 16; // 0.0625m
const W = 200;
const H = 204;
const D = 200;

const A = 28;
const B = 172;
const C = 28;
const D_WALL = 172;
const MID = 100;
const MIDZ = 100;

const GRADE = 14;
const PLATE = 104; // Tall 1-story arched sanctuary colonnade (5.625m above grade)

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
  shortName: 'safehouse_ward_stele',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

// Calm sanctuary cut-stone ashlar shader.
function sanctuaryAshlar(lowHex, highHex) {
  const hiP = paint('ashlar', highHex);
  const midP = paint('ashlar', shadeColorHex(highHex, 0.93));
  const loP = paint('ashlar', lowHex);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    const fn = (row & 1) ? (col ? hiP : midP) : (col ? midP : loP);
    return fn(x & ~7, y & ~7, z & ~7);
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
  const clearH = +((PLATE - GRADE - 4) * VS).toFixed(4);
  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'central_ward_stele_sanctuary',
        name: '中央护界石碑圣坛区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 18), y: f0Y, z: mapper.toZ(C + 18) }),
          max: Object.freeze({ x: mapper.toX(B - 18), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 18) }),
        }),
        features: Object.freeze([
          'towering_bronze_inlaid_runic_ward_stele',
          'stepped_octagonal_altar_dais',
          'four_corner_guardian_stone_pillars',
          'cyan_crystal_ward_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'arched_colonnade_supply_gallery',
        name: '拱柱围廊与探险补给座龛区',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 5), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(B - 5), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'explorer_supply_alcoves_and_benches',
          'windbreak_curtains_and_ward_banners',
          'arched_clerestory_glass_windows',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'south_sanctuary_archway',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(44 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'north_sanctuary_archway',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(44 * VS).toFixed(4),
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

// Helper: carved bronze runic entablature course.
function paintWardBelt(g, x0, x1, z0, z1, y0, stoneHex, bronzeHex, axis) {
  for (let y = y0; y <= y0 + 4; y += 1) {
    const isTrim = y === y0 || y === y0 + 4;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (isTrim) {
          g.set(x, y, z, bronzeHex, 'forged_metal');
        } else {
          const u = axis === 'x' ? x : z;
          const m = ((u % 8) + 8) % 8;
          const isRune = (y === y0 + 2 && m >= 2 && m <= 5) || ((y === y0 + 1 || y === y0 + 3) && (m === 2 || m === 5));
          g.set(x, y, z, isRune ? bronzeHex : stoneHex, isRune ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }
}

// Helper: arched through-wall bronze-mullioned transparent glass window.
function carveArchedWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, bronzeHex, tint } = opts;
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
        if (axis === 'z') g.set(u, y, c, hex, 'ashlar');
        else g.set(c, y, u, hex, 'ashlar');
      }
    }
  }

  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - (y1 - halfW));
    const hw = dy === 0 ? halfW : Math.max(1, Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy))));
    for (let u = centerU - hw; u <= centerU + hw; u += 1) {
      const onRim = y === y0 || Math.abs(u - centerU) === hw || y === y1;
      const onMullion = u === centerU || (detail && y === midY);
      if (onRim || onMullion) {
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

// Helper: cyan-blue crystal ward lantern on forged bronze bracket (emissive_lamp).
function placeCrystalWardLamp(g, x, y, z, axis, dir, bronzeHex, crystalHex) {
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
    g.set(lx, y + dy, lz, crystalHex, 'emissive_lamp');
  }
}

// Helper: bronze crossbar for hanging ward rune banners & windbreak curtains.
function placeBannerRod(g, axis, x, yTop, z, halfW, outDir, bronzeHex) {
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


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_ward_stele_plinth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'ward_stele',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ward_stele_station',
      kind: 'station',
      domain: 'safehouse_ward',
      socket: 'south_ward_stele_plinth',
      at: Object.freeze([0, 0, 4.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.07,10.44,11.19],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"safehouse_ward_court","floorId":0,"floorY":0,"ceiling":3.6,"kind":"ward_court","x":0,"z":0,"hx":3.2,"hz":3.4}],"connectors":[],"targets":[{"id":"target_ward_court","kind":"ward","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"safehouse_ward_court"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"safehouse_ward_court","floorId":0,"floorY":0,"ceiling":3.6,"kind":"ward_court","x":-1.4705,"z":0,"hx":1.7295,"hz":3.4},{"roomId":"safehouse_ward_court_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":1.8545,"z":0,"hx":1.3455,"hz":3.4}],"connectors":[{"id":"door_alt_safehouse_ward_court_alcove","kind":"doorway","from":"safehouse_ward_court","to":"safehouse_ward_court_alcove","points":[[-0.4328,0,0],[1.0472,0,0]]}],"targets":[{"id":"target_ward_court","kind":"ward","at":[-1.4705,0,0]},{"id":"safehouse_ward_court_alcove_target","kind":"room","at":[1.8545,0,0]}],"parts":[{"id":"finish_trim","roomId":"safehouse_ward_court"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Sanctuary cut-stone, weathered bronze & cyan-blue crystal ward palette
  const BASALT_DEEP = 0x262b33;
  const BASALT_DARK = 0x363d47;
  const STONE_LO = 0x565e69;
  const STONE_HI = 0x6f7885;
  const TRIM_STONE = 0x8a93a0;
  const BRONZE = 0x9c7b47;
  const BRONZE_DARK = 0x6f552e;
  const OAK_CRATE = 0x644931;
  const CYAN_WARD = 0x48dce8;

  const plinthShader = sanctuaryAshlar(BASALT_DEEP, BASALT_DARK);
  const wallShader = sanctuaryAshlar(STONE_LO, STONE_HI);

  const stampWithMat = (frame, mat) => (u0, v0, d0, u1, v1, d1, color, key) => frame(u0, v0, d0, u1, v1, d1, color, key ?? mat);
  const frontStamp = stampWithMat(wallFrame(g, 'front', D_WALL), 'ashlar');
  const rearStamp = stampWithMat(wallFrame(g, 'rear', C), 'ashlar');
  const leftStamp = stampWithMat(wallFrame(g, 'left', A), 'ashlar');
  const rightStamp = stampWithMat(wallFrame(g, 'right', B), 'ashlar');

  // =========================================================================
  // 1. GROUNDED STEPPED OCTAGONAL-RECTANGULAR ALTAR PLINTH (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 5 ? 6 : y < 10 ? 4 : 2;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        // Chamfer outermost corners subtly on lower steps for octagonal terrace silhouette
        const dx = Math.max(0, Math.abs(x - MID) - (B - MID - 6));
        const dz = Math.max(0, Math.abs(z - MIDZ) - (D_WALL - MIDZ - 6));
        if (dx + dz > pad + 10) continue;
        const isRim = y === GRADE - 1 && (Math.abs(x - MID) >= B - MID + pad - 1 || Math.abs(z - MIDZ) >= D_WALL - MIDZ + pad - 1);
        g.set(x, y, z, isRim ? BRONZE_DARK : plinthShader(x, y, z), isRim ? 'forged_metal' : 'ashlar');
      }
    }
  }
  // Cardinal entry stone stairs on South (D_WALL) and North (C)
  for (let step = 0; step < 5; step += 1) {
    const sy = 3 + step * 2;
    const dist = 7 + (4 - step) * 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let x = MID - 18; x <= MID + 18; x += 1) {
        for (let t = 0; t <= 2; t += 1) {
          g.set(x, y, D_WALL + dist + t, y === sy ? TRIM_STONE : plinthShader(x, y, D_WALL + dist + t), 'ashlar');
          g.set(x, y, C - dist - t, y === sy ? TRIM_STONE : plinthShader(x, y, C - dist - t), 'ashlar');
        }
      }
    }
  }

  // =========================================================================
  // 2. PAVILION ARCHED COLONNADE & CLERESTORY SHELL (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 5;
  for (let y = GRADE; y <= PLATE; y += 1) {
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, wallShader(x, y, C + t), 'ashlar');
        g.set(x, y, D_WALL - t, wallShader(x, y, D_WALL - t), 'ashlar');
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, wallShader(A + t, y, z), 'ashlar');
        g.set(B - t, y, z, wallShader(B - t, y, z), 'ashlar');
      }
    }
  }
  // Sanctuary Stone Flagstone Floor with inlaid bronze ward cross-lines
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const isWardLine = Math.abs(x - MID) <= 1 || Math.abs(z - MIDZ) <= 1;
      const tile = (((x >> 3) + (z >> 3)) & 1) ? 0x454d58 : 0x3b424c;
      g.set(x, GRADE - 1, z, tile, 'stone');
      g.set(x, GRADE, z, isWardLine ? BRONZE_DARK : tile, isWardLine ? 'forged_metal' : 'stone');
    }
  }

  // =========================================================================
  // 3. FOUR-FACE STEPPED PIERS, ARCHED PORTALS, SUPPLY ALCOVES & ENTABLATURES
  // =========================================================================
  const piersU = [A + 2, MID - 24, MID + 24, B - 2];
  for (const pu of piersU) {
    steppedPier(frontStamp, { center: pu, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
    steppedPier(rearStamp, { center: pu, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
    steppedPier(leftStamp, { center: pu, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
    steppedPier(rightStamp, { center: pu, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_DARK, trim: TRIM_STONE });
  }

  // Bronze Runic Entablature Belts at mid-story (gy = 60) and cornice (gy = PLATE - 5) on all 4 faces
  paintWardBelt(g, A - 3, B + 3, D_WALL, D_WALL + 4, 60, BASALT_DARK, BRONZE, 'x');
  paintWardBelt(g, A - 3, B + 3, C - 4, C, 60, BASALT_DARK, BRONZE, 'x');
  paintWardBelt(g, A - 4, A, C - 3, D_WALL + 3, 60, BASALT_DARK, BRONZE, 'z');
  paintWardBelt(g, B, B + 4, C - 3, D_WALL + 3, 60, BASALT_DARK, BRONZE, 'z');

  paintWardBelt(g, A - 4, B + 4, D_WALL, D_WALL + 5, PLATE - 5, BASALT_DARK, BRONZE, 'x');
  paintWardBelt(g, A - 4, B + 4, C - 5, C, PLATE - 5, BASALT_DARK, BRONZE, 'x');
  paintWardBelt(g, A - 5, A, C - 4, D_WALL + 4, PLATE - 5, BASALT_DARK, BRONZE, 'z');
  paintWardBelt(g, B, B + 5, C - 4, D_WALL + 4, PLATE - 5, BASALT_DARK, BRONZE, 'z');

  // Carve South (Front) and North (Rear) open vaulted entryways
  const PORTAL_R = 16;
  const PORTAL_SPRING = GRADE + 28; // 42, crown at 58
  for (let y = GRADE + 1; y <= PORTAL_SPRING + PORTAL_R; y += 1) {
    const dy = Math.max(0, y - PORTAL_SPRING);
    const hs = dy === 0 ? PORTAL_R : Math.max(0, Math.floor(Math.sqrt(Math.max(0, PORTAL_R * PORTAL_R - dy * dy))));
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let t = -5; t <= 5; t += 1) {
        g.clear(x, y, D_WALL + t);
        g.clear(x, y, C + t);
      }
    }
  }
  archRing(frontStamp, { center: MID, spring: PORTAL_SPRING, radius: PORTAL_R, thickness: 4, depth: 5, stone: TRIM_STONE, joint: BASALT_DEEP, key: BRONZE });
  archRing(rearStamp, { center: MID, spring: PORTAL_SPRING, radius: PORTAL_R, thickness: 4, depth: 5, stone: TRIM_STONE, joint: BASALT_DEEP, key: BRONZE });

  // West (Left) & East (Right) Deeply Recessed Arched Supply & Rest Alcoves (projected outward 6 cells)
  for (const [sideX, dir, stamp] of [[A, -1, leftStamp], [B, 1, rightStamp]]) {
    // Grounded projecting stone alcove box (z = MIDZ-18..MIDZ+18, gy = 0..59)
    for (let y = 0; y <= 59; y += 1) {
      for (let z = MIDZ - 18; z <= MIDZ + 18; z += 1) {
        for (let t = 1; t <= 7; t += 1) {
          const x = sideX + dir * t;
          const isOuter = y < GRADE || t >= 5 || Math.abs(z - MIDZ) >= 15 || y >= 56;
          if (isOuter) {
            const isCap = y === 59 && t === 7;
            g.set(x, y, z, isCap ? BRONZE : y < GRADE ? plinthShader(x, y, z) : wallShader(x, y, z), isCap ? 'forged_metal' : 'ashlar');
          } else {
            g.clear(x, y, z);
          }
        }
      }
    }
    // Open interior alcove arch back into pavilion gallery
    for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
      for (let z = MIDZ - 13; z <= MIDZ + 13; z += 1) {
        for (let t = -5; t <= 4; t += 1) {
          g.clear(sideX + dir * t, y, z);
        }
      }
    }
    archRing(stamp, { center: MIDZ, spring: PORTAL_SPRING, radius: 14, thickness: 3, depth: 4, stone: TRIM_STONE, joint: BASALT_DEEP, key: BRONZE });
    // Built-in explorer stone bench & supply crate shelf inside each side alcove
    for (let z = MIDZ - 12; z <= MIDZ + 12; z += 1) {
      for (let t = 0; t <= 4; t += 1) {
        g.set(sideX + dir * t, GRADE + 6, z, TRIM_STONE, 'ashlar');
        if (Math.abs(z - MIDZ) >= 9) {
          for (let y = GRADE + 1; y <= GRADE + 5; y += 1) g.set(sideX + dir * t, y, z, BASALT_DARK, 'stone');
        }
      }
    }
    if (detail) {
      for (let y = GRADE + 7; y <= GRADE + 13; y += 1) {
        for (let z = MIDZ - 10; z <= MIDZ - 4; z += 1) {
          for (let t = 1; t <= 4; t += 1) {
            g.set(sideX + dir * t, y, z, y === GRADE + 13 ? BRONZE_DARK : OAK_CRATE, y === GRADE + 13 ? 'forged_metal' : 'timber');
          }
        }
      }
    }
  }

  // Sculpted exterior relief on West & East Supply Alcoves + Upper Clerestory Corbel Cornice
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    // Deep recessed exterior blind-arch ward tablet on the outer face of the supply alcove (t = 6..7)
    for (let y = GRADE + 8; y <= 50; y += 1) {
      for (let z = MIDZ - 10; z <= MIDZ + 10; z += 1) {
        const isMedallion = Math.abs(z - MIDZ) <= 3 && y >= GRADE + 20 && y <= GRADE + 30;
        if (isMedallion) {
          g.set(sideX + dir * 8, y, z, BRONZE, 'forged_metal');
        } else {
          g.clear(sideX + dir * 7, y, z);
          g.clear(sideX + dir * 6, y, z);
        }
      }
    }
    // Flanking stepped alcove ribs on outer face
    for (const rz of [MIDZ - 13, MIDZ + 13]) {
      for (let y = 0; y <= 58; y += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          g.set(sideX + dir * 8, y, rz + dz, (y % 12 === 0) ? BRONZE : TRIM_STONE, (y % 12 === 0) ? 'forged_metal' : 'ashlar');
        }
      }
    }
    // Corbeled upper stone bracket cornice at gy = PLATE - 12 .. PLATE - 6 on West & East
    for (let step = 0; step < 3; step += 1) {
      const y = PLATE - 11 + step * 2;
      const out = 3 + step;
      for (let z = C + 6; z <= D_WALL - 6; z += 1) {
        if ((z % 8) < 4 || step === 2) {
          for (let t = 1; t <= out; t += 1) {
            g.set(sideX + dir * t, y, z, step === 2 ? BRONZE : TRIM_STONE, step === 2 ? 'forged_metal' : 'ashlar');
            g.set(sideX + dir * t, y + 1, z, BASALT_DARK, 'stone');
          }
        }
      }
    }
  }

  // Horizontal bronze-and-stone rib courses on West & East bays for crisp architectural relief
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    for (const ry of [GRADE + 22, 82]) {
      for (let z = C + 6; z <= D_WALL - 6; z += 1) {
        if (Math.abs(z - MIDZ) <= 18 && ry < 60) continue;
        for (let t = 1; t <= 4; t += 1) {
          g.set(sideX + dir * t, ry, z, t === 4 ? BRONZE : TRIM_STONE, t === 4 ? 'forged_metal' : 'ashlar');
          g.set(sideX + dir * t, ry + 1, z, BASALT_DARK, 'stone');
        }
      }
    }
  }

  // =========================================================================
  // 4. MULTI-TIERED STEPPED STONE DOME + OCTAGONAL DRUM + CYAN CRYSTAL FINIAL
  // =========================================================================
  // Roof parapet & crenellated sanctuary crown at gy = PLATE..PLATE+8
  for (let z = C + 1; z <= D_WALL - 1; z += 1) {
    for (let x = A + 1; x <= B - 1; x += 1) {
      const inOculus = Math.abs(x - MID) <= 44 && Math.abs(z - MIDZ) <= 44;
      if (!inOculus) {
        g.set(x, PLATE - 2, z, BASALT_DARK, 'stone');
        g.set(x, PLATE - 1, z, TRIM_STONE, 'ashlar');
      }
    }
  }
  for (let x = A - 1; x <= B + 1; x += 1) {
    const merlon = ((x - A) % 10) < 6;
    const topY = merlon ? PLATE + 8 : PLATE + 4;
    for (let y = PLATE + 1; y <= topY; y += 1) {
      const cap = y === topY;
      g.set(x, y, D_WALL + 1, cap ? BRONZE : TRIM_STONE, cap ? 'forged_metal' : 'ashlar');
      g.set(x, y, D_WALL, wallShader(x, y, D_WALL), 'ashlar');
      g.set(x, y, C - 1, cap ? BRONZE : TRIM_STONE, cap ? 'forged_metal' : 'ashlar');
      g.set(x, y, C, wallShader(x, y, C), 'ashlar');
    }
  }
  for (let z = C - 1; z <= D_WALL + 1; z += 1) {
    const merlon = ((z - C) % 10) < 6;
    const topY = merlon ? PLATE + 8 : PLATE + 4;
    for (let y = PLATE + 1; y <= topY; y += 1) {
      const cap = y === topY;
      g.set(A - 1, y, z, cap ? BRONZE : TRIM_STONE, cap ? 'forged_metal' : 'ashlar');
      g.set(A, y, z, wallShader(A, y, z), 'ashlar');
      g.set(B + 1, y, z, cap ? BRONZE : TRIM_STONE, cap ? 'forged_metal' : 'ashlar');
      g.set(B, y, z, wallShader(B, y, z), 'ashlar');
    }
  }

  // Octagonal Stone Drum (r = 46, gy = PLATE..PLATE+26)
  const DRUM_R = 46;
  const DRUM_TOP = PLATE + 26; // 130
  for (let y = PLATE; y <= DRUM_TOP; y += 1) {
    const isBand = y === PLATE + 1 || y === DRUM_TOP || y === DRUM_TOP - 1;
    for (let z = MIDZ - DRUM_R; z <= MIDZ + DRUM_R; z += 1) {
      for (let x = MID - DRUM_R; x <= MID + DRUM_R; x += 1) {
        const ax = Math.abs(x - MID);
        const az = Math.abs(z - MIDZ);
        const oct = Math.max(ax, az, Math.round((ax + az) * 0.72));
        if (oct >= DRUM_R - 4 && oct <= DRUM_R) {
          g.set(x, y, z, isBand && oct === DRUM_R ? BRONZE : wallShader(x, y, z), isBand && oct === DRUM_R ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }

  // Multi-Tiered Stepped Stone Dome (5 concentric octagonal stone tiers, gy = DRUM_TOP+1..DRUM_TOP+36)
  const domeTiers = [
    { y0: DRUM_TOP + 1, h: 7, r: 44 },
    { y0: DRUM_TOP + 8, h: 7, r: 37 },
    { y0: DRUM_TOP + 15, h: 7, r: 29 },
    { y0: DRUM_TOP + 22, h: 7, r: 20 },
    { y0: DRUM_TOP + 29, h: 7, r: 11 },
  ];
  for (const tier of domeTiers) {
    for (let y = tier.y0; y < tier.y0 + tier.h; y += 1) {
      const isStepCap = y === tier.y0 + tier.h - 1;
      for (let z = MIDZ - tier.r; z <= MIDZ + tier.r; z += 1) {
        for (let x = MID - tier.r; x <= MID + tier.r; x += 1) {
          const ax = Math.abs(x - MID);
          const az = Math.abs(z - MIDZ);
          const oct = Math.max(ax, az, Math.round((ax + az) * 0.72));
          if (oct <= tier.r && (oct >= tier.r - 4 || isStepCap)) {
            const isRib = ax <= 1 || az <= 1 || Math.abs(ax - az) <= 1;
            const useBronze = (isStepCap && oct >= tier.r - 1) || (isRib && oct >= tier.r - 1);
            g.set(x, y, z, useBronze ? BRONZE : wallShader(x, y, z), useBronze ? 'forged_metal' : 'ashlar');
          }
        }
      }
    }
  }
  // Crown Cyan-Blue Crystal Lantern Finial at Dome Apex (gy = DRUM_TOP+36..DRUM_TOP+50)
  for (let y = DRUM_TOP + 36; y <= DRUM_TOP + 50; y += 1) {
    const r = y < DRUM_TOP + 40 ? 4 : y < DRUM_TOP + 47 ? 2 : 1;
    const isCrystal = y >= DRUM_TOP + 40 && y <= DRUM_TOP + 47;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= r + 1) {
          g.set(MID + dx, y, MIDZ + dz, isCrystal ? CYAN_WARD : BRONZE, isCrystal ? 'emissive_lamp' : 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 5. HEART OF PAVILION: TOWERING BRONZE-INLAID RUNIC WARD STELE & 4 GUARDIAN PILLARS
  // =========================================================================
  // Grounded central stele core foundation down to gy = 0 + 3-step octagonal altar dais
  for (let step = 0; step < 3; step += 1) {
    const r = 20 - step * 4;
    const y0 = GRADE + 1 + step * 3;
    const y1 = y0 + 2;
    for (let y = y0; y <= y1; y += 1) {
      for (let z = MIDZ - r; z <= MIDZ + r; z += 1) {
        for (let x = MID - r; x <= MID + r; x += 1) {
          const ax = Math.abs(x - MID);
          const az = Math.abs(z - MIDZ);
          if (Math.max(ax, az, Math.round((ax + az) * 0.72)) <= r) {
            const isTrim = y === y1 && Math.max(ax, az) >= r - 1;
            g.set(x, y, z, isTrim ? BRONZE : BASALT_DARK, isTrim ? 'forged_metal' : 'stone');
          }
        }
      }
    }
  }
  // Towering Runic Ward Stele Monolith (gy = GRADE+10..GRADE+76)
  for (let y = GRADE + 10; y <= GRADE + 76; y += 1) {
    const hw = y < GRADE + 26 ? 7 : y < GRADE + 56 ? 6 : y < GRADE + 68 ? 5 : Math.max(1, 5 - ((y - (GRADE + 68)) >> 1));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        const onFace = Math.abs(dx) === hw || Math.abs(dz) === hw;
        const isCornerBronze = Math.abs(dx) === hw && Math.abs(dz) === hw;
        const isRuneSeam = onFace && (dx === 0 || dz === 0) && y >= GRADE + 16 && y <= GRADE + 64 && ((y % 6) < 4);
        const isRing = (y === GRADE + 26 || y === GRADE + 56) && onFace;
        if (isRuneSeam) {
          g.set(MID + dx, y, MIDZ + dz, CYAN_WARD, 'emissive_lamp');
        } else if (isCornerBronze || isRing) {
          g.set(MID + dx, y, MIDZ + dz, BRONZE, 'forged_metal');
        } else {
          g.set(MID + dx, y, MIDZ + dz, BASALT_DEEP, 'stone');
        }
      }
    }
  }

  // Four Inner Corner Guardian Stone Pillars + Supply Niches (MID ± 38, MIDZ ± 38)
  for (const sx of [-38, 38]) {
    for (const sz of [-38, 38]) {
      const px = MID + sx;
      const pz = MIDZ + sz;
      for (let y = GRADE + 1; y <= PLATE - 2; y += 1) {
        const hw = (y <= GRADE + 6 || y >= PLATE - 8) ? 5 : 4;
        for (let dz = -hw; dz <= hw; dz += 1) {
          for (let dx = -hw; dx <= hw; dx += 1) {
            const isBand = y === GRADE + 6 || y === 60 || y === PLATE - 8;
            g.set(px + dx, y, pz + dz, isBand ? BRONZE : TRIM_STONE, isBand ? 'forged_metal' : 'ashlar');
          }
        }
      }
      if (detail) {
        // Cyan crystal ward lamp mounted on inward-facing side of each guardian pillar
        const dirX = sx > 0 ? -1 : 1;
        placeCrystalWardLamp(g, px + dirX * 4, GRADE + 34, pz, 'x', dirX, BRONZE, CYAN_WARD);
      }
    }
  }

  // =========================================================================
  // 6. ARCHED THROUGH-WALL TRANSPARENT GLASS WINDOWS (20 PANES)
  // =========================================================================
  const TINT_CYAN = 0x8ec4cc;
  const TINT_CLEAR = 0xa9c3cb;
  const rawPanes = [];

  const winDefs = [
    // Front 2 lower bay + 2 upper clerestory (4)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: 1, tint: TINT_CLEAR },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: 1, tint: TINT_CLEAR },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 24, y0: 68, halfW: 6, height: 24, outDir: 1, tint: TINT_CYAN },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 24, y0: 68, halfW: 6, height: 24, outDir: 1, tint: TINT_CYAN },

    // Rear 2 lower bay + 2 upper clerestory (4)
    { axis: 'z', wallCoord: C + 1, centerU: A + 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: -1, tint: TINT_CLEAR },
    { axis: 'z', wallCoord: C + 1, centerU: B - 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: -1, tint: TINT_CLEAR },
    { axis: 'z', wallCoord: C + 1, centerU: A + 24, y0: 68, halfW: 6, height: 24, outDir: -1, tint: TINT_CYAN },
    { axis: 'z', wallCoord: C + 1, centerU: B - 24, y0: 68, halfW: 6, height: 24, outDir: -1, tint: TINT_CYAN },

    // West 2 lower bay + 2 upper clerestory (4)
    { axis: 'x', wallCoord: A + 1, centerU: C + 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: -1, tint: TINT_CLEAR },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: -1, tint: TINT_CLEAR },
    { axis: 'x', wallCoord: A + 1, centerU: C + 24, y0: 68, halfW: 6, height: 24, outDir: -1, tint: TINT_CYAN },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 24, y0: 68, halfW: 6, height: 24, outDir: -1, tint: TINT_CYAN },

    // East 2 lower bay + 2 upper clerestory (4)
    { axis: 'x', wallCoord: B - 1, centerU: C + 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: 1, tint: TINT_CLEAR },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 24, y0: GRADE + 14, halfW: 6, height: 26, outDir: 1, tint: TINT_CLEAR },
    { axis: 'x', wallCoord: B - 1, centerU: C + 24, y0: 68, halfW: 6, height: 24, outDir: 1, tint: TINT_CYAN },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 24, y0: 68, halfW: 6, height: 24, outDir: 1, tint: TINT_CYAN },

    // 4 Central Upper Clerestory Arched Windows above portals/alcoves (4)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: MID, y0: 68, halfW: 7, height: 22, outDir: 1, tint: TINT_CYAN },
    { axis: 'z', wallCoord: C + 1, centerU: MID, y0: 68, halfW: 7, height: 22, outDir: -1, tint: TINT_CYAN },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: 68, halfW: 7, height: 22, outDir: -1, tint: TINT_CYAN },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: 68, halfW: 7, height: 22, outDir: 1, tint: TINT_CYAN },

    // 4 Cardinal Drum Clerestory Arched Windows (4)
    { axis: 'z', wallCoord: MIDZ + DRUM_R - 2, centerU: MID, y0: PLATE + 6, halfW: 6, height: 16, outDir: 1, tint: TINT_CYAN },
    { axis: 'z', wallCoord: MIDZ - DRUM_R + 2, centerU: MID, y0: PLATE + 6, halfW: 6, height: 16, outDir: -1, tint: TINT_CYAN },
    { axis: 'x', wallCoord: MID - DRUM_R + 2, centerU: MIDZ, y0: PLATE + 6, halfW: 6, height: 16, outDir: -1, tint: TINT_CYAN },
    { axis: 'x', wallCoord: MID + DRUM_R - 2, centerU: MIDZ, y0: PLATE + 6, halfW: 6, height: 16, outDir: 1, tint: TINT_CYAN },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveArchedWindow(
        g,
        { ...w, stoneHex: BASALT_DARK, trimHex: TRIM_STONE, bronzeHex: BRONZE },
        detail
      )
    );
  }

  // =========================================================================
  // 7. EXTERIOR CYAN-BLUE CRYSTAL WARD LANTERNS (EMISSIVE_LAMP)
  // =========================================================================
  placeCrystalWardLamp(g, MID - 24, GRADE + 34, D_WALL + 4, 'z', 1, BRONZE, CYAN_WARD);
  placeCrystalWardLamp(g, MID + 24, GRADE + 34, D_WALL + 4, 'z', 1, BRONZE, CYAN_WARD);
  placeCrystalWardLamp(g, MID - 24, GRADE + 34, C - 4, 'z', -1, BRONZE, CYAN_WARD);
  placeCrystalWardLamp(g, MID + 24, GRADE + 34, C - 4, 'z', -1, BRONZE, CYAN_WARD);
  placeCrystalWardLamp(g, A - 4, GRADE + 34, MIDZ - 24, 'x', -1, BRONZE, CYAN_WARD);
  placeCrystalWardLamp(g, A - 4, GRADE + 34, MIDZ + 24, 'x', -1, BRONZE, CYAN_WARD);
  placeCrystalWardLamp(g, B + 4, GRADE + 34, MIDZ - 24, 'x', 1, BRONZE, CYAN_WARD);
  placeCrystalWardLamp(g, B + 4, GRADE + 34, MIDZ + 24, 'x', 1, BRONZE, CYAN_WARD);

  // =========================================================================
  // 8. HANGING WARD RUNE BANNERS & WINDBREAK CURTAINS (16 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const WARD_TEAL = 0x1f5a66;
  const SANCTUARY_IVORY = 0x9b9586;
  const DEEP_INDIGO = 0x263459;

  const clothSpecs = [
    // Exterior 4 cardinal facade ward banners flanking central arches (8)
    { axis: 'z', x: MID - 24, yTop: PLATE - 7, z: D_WALL + 4, outDir: 1, w: 6, h: 28, tint: WARD_TEAL, phase: 0.2 },
    { axis: 'z', x: MID + 24, yTop: PLATE - 7, z: D_WALL + 4, outDir: 1, w: 6, h: 28, tint: WARD_TEAL, phase: 1.1 },
    { axis: 'z', x: MID - 24, yTop: PLATE - 7, z: C - 4, outDir: -1, w: 6, h: 28, tint: WARD_TEAL, phase: 0.5 },
    { axis: 'z', x: MID + 24, yTop: PLATE - 7, z: C - 4, outDir: -1, w: 6, h: 28, tint: WARD_TEAL, phase: 1.6 },
    { axis: 'x', x: A - 4, yTop: PLATE - 7, z: MIDZ - 24, outDir: -1, w: 6, h: 28, tint: DEEP_INDIGO, phase: 0.8 },
    { axis: 'x', x: A - 4, yTop: PLATE - 7, z: MIDZ + 24, outDir: -1, w: 6, h: 28, tint: DEEP_INDIGO, phase: 1.9 },
    { axis: 'x', x: B + 4, yTop: PLATE - 7, z: MIDZ - 24, outDir: 1, w: 6, h: 28, tint: DEEP_INDIGO, phase: 0.4 },
    { axis: 'x', x: B + 4, yTop: PLATE - 7, z: MIDZ + 24, outDir: 1, w: 6, h: 28, tint: DEEP_INDIGO, phase: 2.2 },

    // Interior windbreak curtains framing the 4 inner guardian pillar bays (8)
    { axis: 'z', x: MID - 14, yTop: GRADE + 44, z: D_WALL - 7, outDir: -1, w: 8, h: 30, tint: SANCTUARY_IVORY, phase: 0.3 },
    { axis: 'z', x: MID + 14, yTop: GRADE + 44, z: D_WALL - 7, outDir: -1, w: 8, h: 30, tint: SANCTUARY_IVORY, phase: 1.3 },
    { axis: 'z', x: MID - 14, yTop: GRADE + 44, z: C + 7, outDir: 1, w: 8, h: 30, tint: SANCTUARY_IVORY, phase: 0.7 },
    { axis: 'z', x: MID + 14, yTop: GRADE + 44, z: C + 7, outDir: 1, w: 8, h: 30, tint: SANCTUARY_IVORY, phase: 1.8 },
    { axis: 'x', x: A + 7, yTop: GRADE + 44, z: MIDZ - 14, outDir: 1, w: 8, h: 30, tint: WARD_TEAL, phase: 0.6 },
    { axis: 'x', x: A + 7, yTop: GRADE + 44, z: MIDZ + 14, outDir: 1, w: 8, h: 30, tint: WARD_TEAL, phase: 2.0 },
    { axis: 'x', x: B - 7, yTop: GRADE + 44, z: MIDZ - 14, outDir: -1, w: 8, h: 30, tint: WARD_TEAL, phase: 1.0 },
    { axis: 'x', x: B - 7, yTop: GRADE + 44, z: MIDZ + 14, outDir: -1, w: 8, h: 30, tint: WARD_TEAL, phase: 2.4 },
  ];

  for (const c of clothSpecs) {
    placeBannerRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, BRONZE);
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
    culture: 'labyrinth_safehouse',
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
