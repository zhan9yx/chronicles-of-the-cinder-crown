/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/la39_fissure_glimmer_door.js
 * Session 4 LA39 #8: `c9_dws_str_fissure_glimmer_door` (裂隙微光石门亭).
 * Authentic 1-story deepwell secret-floor cut-stone gatehouse pavilion (`VS = 1/16`, `GRADE = 14`,
 * `minY = -0.875m`) featuring grounded fissure-basalt megalith gate piers, stepped thresholds and
 * wing buttresses, a tall front-to-rear pointed-arch star-etched secret portal passage with static
 * bronze star-wheel lintel relief (`kineticParts = []`, metadata in `kineticMetadata`), inlaid
 * glowing fissure-glimmer crystal veins (`emissive_lamp`), split-level stepped stone-slab vaulted
 * roofs and crenellated lookout battlements, 14 gate-guard long banners and dust-guard curtains
 * (`clothParts >= 12`, `pin: 'top'`), 20 pointed-arch iron-mullioned through-wall transparent glass
 * windows (`glassPanes >= 18`), and interior vaulted gate passage flanked by west and east stone
 * guard chambers, with zero static water/fire/smoke voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier, archRing } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_fissure_glimmer_door';

const W = 224;
const H = 188;
const D = 168;
const VS = 1 / 16; // 0.0625 m/voxel

const A = 32;
const B = 192;
const C = 44;
const D_WALL = 124;
const MID = 112;
const MIDZ = 84;

const GRADE = 14; // -0.875m grounded fissure-basalt megalith plinth
const PLATE = 94; // Main gatehouse parapet plate (5.0m above grade)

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
    id: 'front_bronze_starwheel_lintel_lock',
    kind: 'static_starwheel_gate_mechanism',
    axis: 'z',
    centerVoxel: Object.freeze([MID, GRADE + 62, D_WALL + 10]),
    radiusVoxels: 9,
    description: 'Static bronze star-wheel lintel disk and horizontal stone locking bolts above the front secret portal.',
  }),
  Object.freeze({
    id: 'rear_bronze_starwheel_lintel_lock',
    kind: 'static_starwheel_gate_mechanism',
    axis: 'z',
    centerVoxel: Object.freeze([MID, GRADE + 62, C - 10]),
    radiusVoxels: 9,
    description: 'Static bronze star-wheel lintel disk and horizontal stone locking bolts above the rear secret portal.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  shortName: 'fissure_glimmer_door',
  name: '裂隙微光石门亭',
  category: 'building',
  subtype: 'deepwell_secret_fissure_gatehouse',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  footprint: Object.freeze({ widthVoxels: B - A, depthVoxels: D_WALL - C }),
});

// Greedy-mesh-friendly block-aligned cut-stone & slab roof shaders
function fissureAshlar(darkHex, lightHex) {
  const midHex = shadeColorHex(lightHex, 0.92);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? lightHex : midHex) : (col ? midHex : darkHex);
  };
}

function slabRoof(baseHex, ribHex) {
  const lo = shadeColorHex(baseHex, 0.88);
  return (x, y) => {
    if ((x & 15) === 0 || (x & 15) === 1) return ribHex;
    return ((y >> 2) & 1) ? baseHex : lo;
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
        id: 'central_glimmer_gate_passage',
        name: '中轴星纹门洞甬道',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID - 18), y: f0Y, z: mapper.toZ(C + 5) }),
          max: Object.freeze({ x: mapper.toX(MID + 18), y: +(f0Y + clearH).toFixed(4), z: mapper.toZ(D_WALL - 5) }),
        }),
        features: Object.freeze([
          'pointed_arch_through_passage',
          'bronze_floor_star_medallion',
          'transverse_stone_vault_ribs',
          'fissure_glimmer_passage_veins',
        ]),
      }),
      Object.freeze({
        id: 'west_gate_guard_chamber',
        name: '西翼守门石室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f0Y, z: mapper.toZ(C + 6) }),
          max: Object.freeze({ x: mapper.toX(MID - 24), y: +(f0Y + clearH - 0.5).toFixed(4), z: mapper.toZ(D_WALL - 6) }),
        }),
        features: Object.freeze([
          'guard_stone_table',
          'iron_gate_bolt_rack',
          'fissure_glimmer_wall_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'east_gate_guard_chamber',
        name: '东翼守门石室',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(MID + 24), y: f0Y, z: mapper.toZ(C + 6) }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f0Y + clearH - 0.5).toFixed(4), z: mapper.toZ(D_WALL - 6) }),
        }),
        features: Object.freeze([
          'guard_stone_table',
          'bronze_star_seal_pedestal',
          'fissure_glimmer_wall_lanterns',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_pointed_secret_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(52 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'rear_pointed_secret_portal',
        face: 'rear',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(C) }),
        widthM: +(32 * VS).toFixed(4),
        heightM: +(52 * VS).toFixed(4),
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

// Helper: pointed-arch iron-mullioned through-wall real glass window.
function carvePointedWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, ironHex, tint } = opts;
  const y1 = y0 + height;
  const springY = y1 - Math.floor(halfW * 1.3);
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  const spanAtY = (y) => {
    if (y <= springY) return halfW;
    const t = (y - springY) / Math.max(1, y1 - springY);
    return Math.max(0, Math.floor(halfW * (1 - t * t)));
  };

  for (let y = y0; y <= y1; y += 1) {
    const hs = spanAtY(y);
    for (let u = centerU - hs; u <= centerU + hs; u += 1) {
      for (let t = -3; t <= 3; t += 1) {
        if (axis === 'z') g.clear(u, y, wallCoord + t);
        else g.clear(wallCoord + t, y, u);
      }
    }
  }

  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const hs = y >= y0 && y <= y1 ? spanAtY(y) : halfW;
    const pad = y > y1 || y < y0 ? 2 : 2;
    for (let u = u0 - pad; u <= u1 + pad; u += 1) {
      const du = Math.abs(u - centerU);
      if (y >= y0 && y <= y1 && du <= hs) continue;
      if (y > springY && y <= y1 && du > hs + 3) continue;
      if (y > y1 && du > 3) continue;
      const isHood = y > y1;
      const isSill = y < y0;
      const maxOut = isHood ? 5 : isSill ? 4 : 3;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const hex = isHood || isSill ? trimHex : stoneHex;
        if (axis === 'z') g.set(u, y, c, hex, 'ashlar');
        else g.set(c, y, u, hex, 'ashlar');
      }
    }
  }

  const midY = (y0 + springY) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    const hs = spanAtY(y);
    for (let u = centerU - hs; u <= centerU + hs; u += 1) {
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
    gx: axis === 'z' ? centerU : wallCoord - outDir * 1.0,
    gy: (y0 + y1) * 0.5,
    gz: axis === 'z' ? wallCoord - outDir * 1.0 : centerU,
    wCells: halfW * 2,
    hCells: height,
    tint,
  };
}

// Helper: static bronze star-wheel lintel relief disk + horizontal locking bolts.
function placeStarwheelRelief(g, cx, cy, zBase, outDir, bronzeHex, ironHex, glowHex) {
  const R = 8;
  for (let dy = -R; dy <= R; dy += 1) {
    for (let dx = -R; dx <= R; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 > R * R + 2) continue;
      const r = Math.sqrt(r2);
      const isRim = r >= R - 1.6;
      const isStar = Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1;
      const isCore = r <= 2.2;
      g.set(cx + dx, cy + dy, zBase + outDir, ironHex, 'forged_metal');
      if (isRim || isStar || isCore) {
        g.set(cx + dx, cy + dy, zBase + outDir * 2, isCore ? glowHex : bronzeHex, isCore ? 'emissive_lamp' : 'forged_metal');
        if (isRim || isCore) {
          g.set(cx + dx, cy + dy, zBase + outDir * 3, isCore ? glowHex : bronzeHex, isCore ? 'emissive_lamp' : 'forged_metal');
        }
      }
    }
  }
  // Horizontal bronze-capped stone locking bolts flanking the starwheel
  for (const sgn of [-1, 1]) {
    for (let dx = R + 1; dx <= R + 9; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        const isTip = dx >= R + 7;
        g.set(cx + sgn * dx, cy + dy, zBase + outDir, isTip ? bronzeHex : ironHex, 'forged_metal');
        g.set(cx + sgn * dx, cy + dy, zBase + outDir * 2, bronzeHex, 'forged_metal');
      }
    }
  }
}

// Helper: glowing fissure crystal vein inlaid along a stone wall surface (emissive_lamp).
function placeFissureVein(g, axis, coord, uStart, y0, y1, outDir, glowHex, darkHex) {
  for (let y = y0; y <= y1; y += 1) {
    const jitter = Math.round(Math.sin((y - y0) * 0.25) * 2);
    const u = uStart + jitter;
    for (let du = -1; du <= 1; du += 1) {
      const isCore = du === 0;
      if (axis === 'z') {
        g.set(u + du, y, coord + outDir, isCore ? glowHex : darkHex, isCore ? 'emissive_lamp' : 'stone');
      } else {
        g.set(coord + outDir, y, u + du, isCore ? glowHex : darkHex, isCore ? 'emissive_lamp' : 'stone');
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Deepwell Fissure Basalt, Slate-Granite, Forged Bronze & Glimmer Crystal Palette (3 materials)
  const BASALT_DEEP = 0x1e222b;
  const BASALT_DARK = 0x2d3340;
  const STONE_MID = 0x444c5c;
  const STONE_LIGHT = 0x5f697d;
  const ROOF_SLAB = 0x313947;
  const ROOF_RIB = 0x232934;
  const IRON_DARK = 0x383e4a;
  const BRONZE_STAR = 0xb08b47;
  const GLIMMER_CYAN = 0x7ed6ff;

  const plinthShader = paint('ashlar', BASALT_DARK);
  const wallShader = paint('ashlar', STONE_MID);
  const roofShader = paint('tile', ROOF_SLAB);

  const wrapMat = (fn, defKey = 'ashlar') => (u0, v0, d0, u1, v1, d1, col, key = defKey) => fn(u0, v0, d0, u1, v1, d1, col, key);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  // =========================================================================
  // 1. GROUNDED FISSURE-BASALT MEGALITH PLINTH (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 5 ? 6 : y < 10 ? 4 : 2;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'stone');
      }
    }
  }

  // =========================================================================
  // 2. GATEHOUSE SHELL WALLS & INTERIOR PASSAGE PARTITION WALLS (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 5;
  for (let y = GRADE; y <= PLATE; y += 1) {
    const isBand = y === GRADE + 38 || y === GRADE + 39 || y >= PLATE - 2;
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, isBand ? STONE_LIGHT : wallShader(x, y, C + t), 'ashlar');
        g.set(x, y, D_WALL - t, isBand ? STONE_LIGHT : wallShader(x, y, D_WALL - t), 'ashlar');
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, isBand ? STONE_LIGHT : wallShader(A + t, y, z), 'ashlar');
        g.set(B - t, y, z, isBand ? STONE_LIGHT : wallShader(B - t, y, z), 'ashlar');
      }
    }
  }
  // Raised central gatehouse bridge tower walls (x = MID-28..MID+28, y = PLATE+1..PLATE+16)
  for (let y = PLATE + 1; y <= PLATE + 16; y += 1) {
    for (let x = MID - 28; x <= MID + 28; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, wallShader(x, y, C + t), 'ashlar');
        g.set(x, y, D_WALL - t, wallShader(x, y, D_WALL - t), 'ashlar');
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < 4; t += 1) {
        g.set(MID - 28 + t, y, z, wallShader(MID - 28 + t, y, z), 'ashlar');
        g.set(MID + 28 - t, y, z, wallShader(MID + 28 - t, y, z), 'ashlar');
      }
    }
  }

  // Interior stone floor & central bronze star-medallion
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const dx = x - MID;
      const dz = z - MIDZ;
      const r2 = dx * dx + dz * dz;
      const isStarRing = r2 >= 140 && r2 <= 185;
      const isStarCross = r2 <= 185 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
      g.set(x, GRADE - 1, z, BASALT_DEEP, 'stone');
      g.set(x, GRADE, z, isStarRing || isStarCross ? BRONZE_STAR : wallShader(x, GRADE, z), isStarRing || isStarCross ? 'forged_metal' : 'ashlar');
    }
  }
  // Interior guard-chamber partition walls flanking the central passage (x = MID-22 & MID+22)
  for (const partX of [MID - 22, MID + 22]) {
    for (let y = GRADE + 1; y <= PLATE - 2; y += 1) {
      for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
        const inSideDoor = Math.abs(z - MIDZ) <= 8 && y <= GRADE + 28;
        if (!inSideDoor) {
          for (let dx = -1; dx <= 1; dx += 1) {
            g.set(partX + dx, y, z, wallShader(partX + dx, y, z), 'ashlar');
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. FOUR-FACE STEPPED BUTTRESS PIERS, CORBELED BATTLEMENTS & FISSURE CRYSTAL VEINS
  // =========================================================================
  for (const px of [A, MID - 28, MID + 28, B]) {
    const isCenter = Math.abs(px - MID) < 35;
    const topY = isCenter ? PLATE + 16 : PLATE;
    steppedPier(frontStamp, { center: px, base: 0, spring: GRADE + 44, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    steppedPier(rearStamp, { center: px, base: 0, spring: GRADE + 44, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    for (let y = GRADE + 45; y <= topY; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let t = 1; t <= 4; t += 1) {
          const isBand = y % 14 === 0;
          g.set(px + dx, y, D_WALL + t, isBand ? BRONZE_STAR : STONE_MID, isBand ? 'forged_metal' : 'ashlar');
          g.set(px + dx, y, C - t, isBand ? BRONZE_STAR : STONE_MID, isBand ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }
  for (const pz of [C + 2, MIDZ, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: GRADE + 44, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    steppedPier(rightStamp, { center: pz, base: 0, spring: GRADE + 44, half: 4, stone: BASALT_DARK, trim: STONE_LIGHT });
    for (let y = GRADE + 45; y <= PLATE; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let t = 1; t <= 4; t += 1) {
          const isBand = y % 14 === 0;
          g.set(A - t, y, pz + dz, isBand ? BRONZE_STAR : STONE_MID, isBand ? 'forged_metal' : 'ashlar');
          g.set(B + t, y, pz + dz, isBand ? BRONZE_STAR : STONE_MID, isBand ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }

  // West & East Central Projecting Fissure-Vein Stone Bastions (grounded to gy = 0)
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    for (let y = 0; y <= PLATE; y += 1) {
      const depthOut = y < GRADE ? 8 : y < GRADE + 42 ? 7 : 5;
      for (let z = MIDZ - 11; z <= MIDZ + 11; z += 1) {
        for (let t = 1; t <= depthOut; t += 1) {
          g.set(sideX + dir * t, y, z, y < GRADE ? plinthShader(sideX + dir * t, y, z) : wallShader(sideX + dir * t, y, z), y < GRADE ? 'stone' : 'ashlar');
        }
      }
    }
    placeFissureVein(g, 'x', sideX + dir * 7, MIDZ, GRADE + 8, GRADE + 40, dir, GLIMMER_CYAN, BASALT_DEEP);
  }

  // Projecting Mid-Band Stringcourse & Corbeled Lookout Battlements on ALL 4 faces
  for (let x = A - 4; x <= B + 4; x += 1) {
    const isCenter = Math.abs(x - MID) <= 28;
    const topY = isCenter ? PLATE + 16 : PLATE;
    for (let t = 1; t <= 4; t += 1) {
      g.set(x, GRADE + 38, D_WALL + t, t === 4 ? BRONZE_STAR : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(x, GRADE + 38, C - t, t === 4 ? BRONZE_STAR : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
    }
    for (let step = 0; step < 3; step += 1) {
      const out = 3 + step * 2;
      if ((x % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(x, topY - 6 + step * 2, D_WALL + t, STONE_LIGHT, 'ashlar');
          g.set(x, topY - 5 + step * 2, D_WALL + t, BASALT_DARK, 'stone');
          g.set(x, topY - 6 + step * 2, C - t, STONE_LIGHT, 'ashlar');
          g.set(x, topY - 5 + step * 2, C - t, BASALT_DARK, 'stone');
        }
      }
    }
    // Crenellated lookout merlons atop gatehouse parapet
    if (((x - A) % 12) < 6) {
      for (let y = topY + 1; y <= topY + 7; y += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(x, y, D_WALL + t, y === topY + 7 ? STONE_LIGHT : wallShader(x, y, D_WALL + t), 'ashlar');
          g.set(x, y, C - t, y === topY + 7 ? STONE_LIGHT : wallShader(x, y, C - t), 'ashlar');
        }
      }
    }
  }
  for (let z = C - 4; z <= D_WALL + 4; z += 1) {
    for (let t = 1; t <= 4; t += 1) {
      g.set(A - t, GRADE + 38, z, t === 4 ? BRONZE_STAR : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(B + t, GRADE + 38, z, t === 4 ? BRONZE_STAR : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
    }
    for (let step = 0; step < 3; step += 1) {
      const out = 3 + step * 2;
      if ((z % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          g.set(A - t, PLATE - 6 + step * 2, z, STONE_LIGHT, 'ashlar');
          g.set(A - t, PLATE - 5 + step * 2, z, BASALT_DARK, 'stone');
          g.set(B + t, PLATE - 6 + step * 2, z, STONE_LIGHT, 'ashlar');
          g.set(B + t, PLATE - 5 + step * 2, z, BASALT_DARK, 'stone');
        }
      }
    }
    if (((z - C) % 12) < 6) {
      for (let y = PLATE + 1; y <= PLATE + 7; y += 1) {
        for (let t = 1; t <= 4; t += 1) {
          g.set(A - t, y, z, y === PLATE + 7 ? STONE_LIGHT : wallShader(A - t, y, z), 'ashlar');
          g.set(B + t, y, z, y === PLATE + 7 ? STONE_LIGHT : wallShader(B + t, y, z), 'ashlar');
        }
      }
    }
  }

  // =========================================================================
  // 4. FRONT & REAR PROJECTING MEGALITH GATE PORTALS, POINTED THROUGH-PASSAGE & STARWHEEL LINTEL
  // =========================================================================
  const PORTAL_HW = 24;
  for (const [zWall, outDir, stamp] of [[D_WALL, 1, frontStamp], [C, -1, rearStamp]]) {
    // Grounded projecting megalith gate surround (10 voxels deep, gy = 0..GRADE+76)
    for (let y = 0; y <= GRADE + 76; y += 1) {
      for (let t = 1; t <= 10; t += 1) {
        const z = zWall + outDir * t;
        for (let x = MID - PORTAL_HW; x <= MID + PORTAL_HW; x += 1) {
          const isCap = y >= GRADE + 74;
          g.set(x, y, z, isCap ? BRONZE_STAR : y < GRADE ? plinthShader(x, y, z) : wallShader(x, y, z), isCap ? 'forged_metal' : y < GRADE ? 'stone' : 'ashlar');
        }
      }
    }
    // Stepped stone threshold stairs descending to gy = 0
    for (let step = 0; step < 4; step += 1) {
      const sy = 4 + step * 3;
      const zStep = zWall + outDir * (11 + (3 - step) * 2);
      for (let y = 0; y <= sy; y += 1) {
        for (let x = MID - 18; x <= MID + 18; x += 1) {
          g.set(x, y, zStep, y === sy ? STONE_LIGHT : plinthShader(x, y, zStep), y === sy ? 'ashlar' : 'stone');
          g.set(x, y, zStep + outDir, y === sy ? STONE_LIGHT : plinthShader(x, y, zStep + outDir), y === sy ? 'ashlar' : 'stone');
        }
      }
    }
    // Glowing fissure crystal veins flanking the megalith gate piers
    placeFissureVein(g, 'z', zWall + outDir * 10, MID - 20, GRADE + 6, GRADE + 52, outDir, GLIMMER_CYAN, BASALT_DEEP);
    placeFissureVein(g, 'z', zWall + outDir * 10, MID + 20, GRADE + 6, GRADE + 52, outDir, GLIMMER_CYAN, BASALT_DEEP);

    // Bronze Starwheel Lintel Mechanism Relief above the pointed portal arch
    placeStarwheelRelief(g, MID, GRADE + 62, zWall + outDir * 10, outDir, BRONZE_STAR, IRON_DARK, GLIMMER_CYAN);

    // Outer portal arch ring framing the pointed opening
    archRing(wrapMat(wallFrame(g, outDir > 0 ? 'front' : 'rear', zWall + outDir * 10)), {
      center: MID,
      spring: GRADE + 34,
      radius: 15,
      thickness: 3,
      depth: 3,
      stone: STONE_LIGHT,
      joint: BASALT_DEEP,
      key: BRONZE_STAR,
    });
    // Also frame main wall plane so relief is crisp inside the reveal
    archRing(stamp, {
      center: MID,
      spring: GRADE + 34,
      radius: 15,
      thickness: 3,
      depth: 3,
      stone: STONE_LIGHT,
      joint: BASALT_DEEP,
      key: BRONZE_STAR,
    });
  }

  // Carve Tall Pointed-Arch Through-Passage completely from front portal to rear portal
  const ARCH_SPRING = GRADE + 34; // 48
  const ARCH_TOP = GRADE + 52;    // 66
  for (let y = GRADE + 1; y <= ARCH_TOP; y += 1) {
    let hs = 14;
    if (y > ARCH_SPRING) {
      const t = (y - ARCH_SPRING) / (ARCH_TOP - ARCH_SPRING);
      hs = Math.max(2, Math.floor(14 * (1 - t * t)));
    }
    for (let x = MID - hs; x <= MID + hs; x += 1) {
      for (let z = C - 12; z <= D_WALL + 12; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  // Interior transverse pointed vault ribs across the gate passage
  for (const rz of [C + 18, MIDZ, D_WALL - 18]) {
    for (let x = MID - 16; x <= MID + 16; x += 1) {
      const dx = Math.abs(x - MID);
      const yRib = ARCH_TOP + 2 - Math.floor((dx * dx) / 14);
      if (yRib >= ARCH_SPRING) {
        g.set(x, yRib, rz, STONE_LIGHT, 'ashlar');
        g.set(x, yRib + 1, rz, BRONZE_STAR, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 5. SPLIT-LEVEL STEPPED STONE-SLAB VAULT ROOFS (WING ROOFS + RAISED CENTRAL VAULT)
  // =========================================================================
  // West & East Wing Pitched Stone-Slab Roofs (y = PLATE+2..PLATE+26)
  for (const [wx0, wx1] of [[A - 4, MID - 26], [MID + 26, B + 4]]) {
    const halfD = (D_WALL - C) * 0.5 + 4;
    for (let x = wx0; x <= wx1; x += 1) {
      for (let z = C - 4; z <= D_WALL + 4; z += 1) {
        const dz = Math.abs(z - MIDZ);
        const t = Math.min(1, dz / halfD);
        const ry = PLATE + 4 + Math.round(22 * (1 - t));
        g.set(x, ry, z, roofShader(x, ry, z), 'tile');
        g.set(x, ry - 1, z, BASALT_DARK, 'stone');
      }
    }
  }
  // Raised Central Gatehouse Vaulted Stone-Slab Roof (x = MID-30..MID+30, y = PLATE+18..PLATE+44)
  const cHalfD = (D_WALL - C) * 0.5 + 5;
  for (let x = MID - 30; x <= MID + 30; x += 1) {
    for (let z = C - 5; z <= D_WALL + 5; z += 1) {
      const dz = Math.abs(z - MIDZ);
      const t = Math.min(1, dz / cHalfD);
      const ry = PLATE + 18 + Math.round(26 * Math.cos(t * Math.PI * 0.48));
      const isRidge = dz <= 2;
      g.set(x, ry, z, isRidge ? BRONZE_STAR : roofShader(x, ry, z), isRidge ? 'forged_metal' : 'tile');
      g.set(x, ry - 1, z, BASALT_DARK, 'stone');
    }
  }

  // =========================================================================
  // 6. POINTED-ARCH IRON-MULLIONED THROUGH-WALL TRANSPARENT GLASS WINDOWS (20 PANES)
  // =========================================================================
  const TINT_GLIMMER = 0x9ec7de;
  const TINT_SLATE = 0x8ea8bd;
  const rawPanes = [];

  const winDefs = [
    // Front wall (6: 4 on flanking guard wings + 2 high clerestory on central bridge tower)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 24, y0: GRADE + 14, halfW: 6, height: 22, outDir: 1, tint: TINT_GLIMMER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 24, y0: GRADE + 14, halfW: 6, height: 22, outDir: 1, tint: TINT_GLIMMER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 24, y0: GRADE + 46, halfW: 6, height: 20, outDir: 1, tint: TINT_SLATE },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 24, y0: GRADE + 46, halfW: 6, height: 20, outDir: 1, tint: TINT_SLATE },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: MID - 14, y0: PLATE + 1, halfW: 4, height: 11, outDir: 1, tint: TINT_GLIMMER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: MID + 14, y0: PLATE + 1, halfW: 4, height: 11, outDir: 1, tint: TINT_GLIMMER },

    // Rear wall (6: symmetric to front)
    { axis: 'z', wallCoord: C + 1, centerU: A + 24, y0: GRADE + 14, halfW: 6, height: 22, outDir: -1, tint: TINT_GLIMMER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 24, y0: GRADE + 14, halfW: 6, height: 22, outDir: -1, tint: TINT_GLIMMER },
    { axis: 'z', wallCoord: C + 1, centerU: A + 24, y0: GRADE + 46, halfW: 6, height: 20, outDir: -1, tint: TINT_SLATE },
    { axis: 'z', wallCoord: C + 1, centerU: B - 24, y0: GRADE + 46, halfW: 6, height: 20, outDir: -1, tint: TINT_SLATE },
    { axis: 'z', wallCoord: C + 1, centerU: MID - 14, y0: PLATE + 1, halfW: 4, height: 11, outDir: -1, tint: TINT_GLIMMER },
    { axis: 'z', wallCoord: C + 1, centerU: MID + 14, y0: PLATE + 1, halfW: 4, height: 11, outDir: -1, tint: TINT_GLIMMER },

    // West wall (4: 2 lower + 2 upper flanking central fissure bastion)
    { axis: 'x', wallCoord: A + 1, centerU: C + 18, y0: GRADE + 14, halfW: 5, height: 22, outDir: -1, tint: TINT_GLIMMER },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 18, y0: GRADE + 14, halfW: 5, height: 22, outDir: -1, tint: TINT_GLIMMER },
    { axis: 'x', wallCoord: A + 1, centerU: C + 18, y0: GRADE + 46, halfW: 5, height: 20, outDir: -1, tint: TINT_SLATE },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 18, y0: GRADE + 46, halfW: 5, height: 20, outDir: -1, tint: TINT_SLATE },

    // East wall (4: symmetric to West)
    { axis: 'x', wallCoord: B - 1, centerU: C + 18, y0: GRADE + 14, halfW: 5, height: 22, outDir: 1, tint: TINT_GLIMMER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 18, y0: GRADE + 14, halfW: 5, height: 22, outDir: 1, tint: TINT_GLIMMER },
    { axis: 'x', wallCoord: B - 1, centerU: C + 18, y0: GRADE + 46, halfW: 5, height: 20, outDir: 1, tint: TINT_SLATE },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 18, y0: GRADE + 46, halfW: 5, height: 20, outDir: 1, tint: TINT_SLATE },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carvePointedWindow(
        g,
        { ...w, stoneHex: STONE_MID, trimHex: STONE_LIGHT, ironHex: IRON_DARK },
        detail
      )
    );
  }

  // =========================================================================
  // 7. INTERIOR GUARD CHAMBERS & FISSURE GLIMMER CRYSTAL LAMPS
  // =========================================================================
  // West & East Guard Stone Tables
  for (const gx of [A + 22, B - 22]) {
    for (let y = GRADE + 1; y <= GRADE + 11; y += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const isTop = y >= GRADE + 9;
          const isPed = Math.abs(dx) <= 4 && Math.abs(dz) <= 5;
          if (isTop || isPed) g.set(gx + dx, y, MIDZ + dz, isTop ? STONE_LIGHT : BASALT_DARK, isTop ? 'ashlar' : 'stone');
        }
      }
    }
  }
  // Interior Fissure Glimmer Crystal Veins along central passage walls
  placeFissureVein(g, 'x', MID - 20, MIDZ - 18, GRADE + 10, GRADE + 34, 1, GLIMMER_CYAN, BASALT_DEEP);
  placeFissureVein(g, 'x', MID - 20, MIDZ + 18, GRADE + 10, GRADE + 34, 1, GLIMMER_CYAN, BASALT_DEEP);
  placeFissureVein(g, 'x', MID + 20, MIDZ - 18, GRADE + 10, GRADE + 34, -1, GLIMMER_CYAN, BASALT_DEEP);
  placeFissureVein(g, 'x', MID + 20, MIDZ + 18, GRADE + 10, GRADE + 34, -1, GLIMMER_CYAN, BASALT_DEEP);

  if (detail) {
    // Iron gate-bolt rack in West Guard Chamber & Bronze Star Seal Pedestal in East Guard Chamber
    for (let y = GRADE + 1; y <= GRADE + 20; y += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        if (y === GRADE + 12 || Math.abs(dz) === 6) {
          g.set(A + 10, y, C + 18 + dz, IRON_DARK, 'forged_metal');
        }
      }
    }
    for (let y = GRADE + 1; y <= GRADE + 16; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const isOrb = y >= GRADE + 13 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
          g.set(B - 14 + dx, y, C + 18 + dz, isOrb ? GLIMMER_CYAN : y >= GRADE + 11 ? BRONZE_STAR : BASALT_DARK, isOrb ? 'emissive_lamp' : y >= GRADE + 11 ? 'forged_metal' : 'stone');
        }
      }
    }
  }

  // =========================================================================
  // 8. GATE-GUARD LONG BANNERS & DUST-GUARD CURTAINS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const ASTRAL_INDIGO = 0x28385c;
  const SILVER_SLATE = 0x6b7c93;
  const DUST_LINEN = 0x7c7669;

  const clothSpecs = [
    // Front Gatehouse Guard Long Banners (4)
    { axis: 'z', x: MID - 28, yTop: PLATE - 8, z: D_WALL + 4, outDir: 1, w: 7, h: 28, tint: ASTRAL_INDIGO, phase: 0.2 },
    { axis: 'z', x: MID + 28, yTop: PLATE - 8, z: D_WALL + 4, outDir: 1, w: 7, h: 28, tint: ASTRAL_INDIGO, phase: 1.1 },
    { axis: 'z', x: A + 10, yTop: PLATE - 10, z: D_WALL + 3, outDir: 1, w: 6, h: 24, tint: SILVER_SLATE, phase: 0.6 },
    { axis: 'z', x: B - 10, yTop: PLATE - 10, z: D_WALL + 3, outDir: 1, w: 6, h: 24, tint: SILVER_SLATE, phase: 1.7 },

    // Rear Gatehouse Guard Long Banners (4)
    { axis: 'z', x: MID - 28, yTop: PLATE - 8, z: C - 4, outDir: -1, w: 7, h: 28, tint: ASTRAL_INDIGO, phase: 0.4 },
    { axis: 'z', x: MID + 28, yTop: PLATE - 8, z: C - 4, outDir: -1, w: 7, h: 28, tint: ASTRAL_INDIGO, phase: 1.4 },
    { axis: 'z', x: A + 10, yTop: PLATE - 10, z: C - 3, outDir: -1, w: 6, h: 24, tint: SILVER_SLATE, phase: 0.9 },
    { axis: 'z', x: B - 10, yTop: PLATE - 10, z: C - 3, outDir: -1, w: 6, h: 24, tint: SILVER_SLATE, phase: 2.0 },

    // West & East Exterior Dust-Guard Curtains & Wing Banners (4)
    { axis: 'x', x: A - 6, yTop: PLATE - 10, z: MIDZ - 6, outDir: -1, w: 6, h: 24, tint: DUST_LINEN, phase: 0.3 },
    { axis: 'x', x: A - 6, yTop: PLATE - 10, z: MIDZ + 6, outDir: -1, w: 6, h: 24, tint: DUST_LINEN, phase: 1.5 },
    { axis: 'x', x: B + 6, yTop: PLATE - 10, z: MIDZ - 6, outDir: 1, w: 6, h: 24, tint: DUST_LINEN, phase: 0.7 },
    { axis: 'x', x: B + 6, yTop: PLATE - 10, z: MIDZ + 6, outDir: 1, w: 6, h: 24, tint: DUST_LINEN, phase: 1.9 },

    // Interior Passage Dust-Guard Drapes (2)
    { axis: 'z', x: MID - 10, yTop: ARCH_SPRING + 4, z: D_WALL - 8, outDir: -1, w: 7, h: 28, tint: DUST_LINEN, phase: 0.5 },
    { axis: 'z', x: MID + 10, yTop: ARCH_SPRING + 4, z: C + 8, outDir: 1, w: 7, h: 28, tint: DUST_LINEN, phase: 1.6 },
  ];

  for (const c of clothSpecs) {
    placeBannerRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, BRONZE_STAR);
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
    culture: 'deepwell_fissure_sanctum',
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_glimmer_door_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
  }),
  Object.freeze({
    id: 'sock_glimmer_door_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.9 }) }),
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
      id: 'fissure_glimmer_door_station',
      kind: 'station',
      domain: 'glimmer_gate',
      socket: 'sock_glimmer_door_station',
      at: Object.freeze([0, 0.9, 0.7]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,6.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_glimmer_gate_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":2.2,"floorY":0,"ceiling":5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_glimmer_gate_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_glimmer_gate_passage","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":2.2,"floorY":0,"ceiling":5},{"roomId":"central_glimmer_gate_passage_alcove","floorId":0,"floorY":0,"ceiling":5,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":2.2}],"connectors":[{"id":"door_alt_central_glimmer_gate_passage_alcove","kind":"doorway","from":"central_glimmer_gate_passage","to":"central_glimmer_gate_passage_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"central_glimmer_gate_passage_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_glimmer_gate_passage"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
