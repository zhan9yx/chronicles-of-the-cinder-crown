import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};
import { wallFrame, steppedPier, archRing } from '../../../../core/ArchitecturalRelief.js';

function ashlar(darkHex, lightHex) {
  const midHex = shadeColorHex(lightHex, 0.93);
  return (x, y, z) => {
    const row = y >> 3;
    const col = ((x >> 4) + (z >> 4) + (row & 1)) & 1;
    return (row & 1) ? (col ? lightHex : midHex) : (col ? midHex : darkHex);
  };
}

function stoneRoof(baseHex, darkHex) {
  const lo = shadeColorHex(baseHex, 0.88);
  return (x, y) => {
    if ((x & 15) === 0 || (x & 15) === 1) return darkHex;
    return ((y >> 2) & 1) ? baseHex : lo;
  };
}

function plankFloor(baseHex) {
  const lo = shadeColorHex(baseHex, 0.91);
  return (x, y, z) => (((x >> 2) + (z >> 3)) & 1 ? baseHex : lo);
}

export const entryId = 'c9_dws_enc_sanctum_bronze_vaulthouse';

// 2-story Imperial Sanctum Bronze Vaulthouse (deepwell secret floor)
const W = 216;
const H = 208;
const D = 192;
const VS = 1 / 16; // 0.0625 m/voxel

const A = 36;
const B = 180;
const C = 36;
const D_WALL = 144;
const MID = 108;
const MIDZ = 90;

const GRADE = 14;        // -0.875m grounded obsidian-basalt plinth
const F1_HEIGHT = 52;    // 3.25m ground story
const F2_Y = GRADE + F1_HEIGHT; // 66
const F2_HEIGHT = 50;    // 3.125m upper treasury story
const PLATE = F2_Y + F2_HEIGHT; // 116
const DOME_BASE_Y = PLATE + 6;  // 122
const DOME_TOP_Y = 166;
const CUPOLA_TOP_Y = 182;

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
  shortName: 'sanctum_bronze_vaulthouse',
  name: '圣所青铜金库阁',
  category: 'building',
  subtype: 'deepwell_secret_sanctum_vaulthouse',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  footprint: Object.freeze({ widthVoxels: B - A, depthVoxels: D_WALL - C }),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([]),
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'main_circular_geared_bronze_vault_door',
    kind: 'static_geared_vault_door',
    axis: 'z',
    centerVoxel: Object.freeze([MID, GRADE + 22, D_WALL + 1]),
    radiusVoxels: 13,
    description: 'Static circular geared bronze vault door with concentric locking wheel and radial bolts.',
  }),
]);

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
  const f1Y = +(0.5 * VS).toFixed(4);
  const f1H = +(F1_HEIGHT * VS).toFixed(4);
  const f2Y = +((F2_Y - GRADE + 2) * VS).toFixed(4);
  const f2H = +(F2_HEIGHT * VS).toFixed(4);
  return Object.freeze({
    stories: 2,
    storyHeightsMeters: Object.freeze([f1H, f2H]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'guard_registry_hall_and_stair',
        name: '一层守卫登记厅与金库石梯',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f1Y, z: mapper.toZ(C + 6) }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f1Y + f1H - 0.25).toFixed(4), z: mapper.toZ(D_WALL - 6) }),
        }),
        features: Object.freeze([
          'guard_registry_stone_desk',
          'bronze_ledger_lectern',
          'cut_stone_vault_staircase',
          'bronze_eternal_wall_sconces',
        ]),
      }),
      Object.freeze({
        id: 'relic_casket_treasury_chamber',
        name: '二层遗物宝匣陈列室与青铜锁柜',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 6), y: f2Y, z: mapper.toZ(C + 6) }),
          max: Object.freeze({ x: mapper.toX(B - 6), y: +(f2Y + f2H - 0.25).toFixed(4), z: mapper.toZ(D_WALL - 6) }),
        }),
        features: Object.freeze([
          'stepped_granite_relic_dais',
          'illuminated_bronze_relic_caskets',
          'imperial_bronze_lockbox_cabinets',
          'ribbed_dome_vault_oculus',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_bronze_vault_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(D_WALL) }),
        widthM: +(26 * VS).toFixed(4),
        heightM: +(36 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'west_vault_stone_stair',
        fromFloor: 0,
        toFloor: 1,
        startPosition: Object.freeze({ x: mapper.toX(A + 15), y: f1Y, z: mapper.toZ(D_WALL - 24) }),
        endPosition: Object.freeze({ x: mapper.toX(A + 15), y: f2Y, z: mapper.toZ(C + 18) }),
        widthM: +(12 * VS).toFixed(4),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

// Helper: arched copper-mullioned through-wall real glass window with projecting bronze hood & stone sill.
function carveVaultWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, bronzeHex, copperHex, tint } = opts;
  const y1 = y0 + height;
  const springY = y1 - halfW;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  // Carve arched opening cleanly through wall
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

  // Projecting bronze-trimmed arch surround, corbeled sill & stepped hood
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
        const hex = isHood ? bronzeHex : isSill ? stoneHex : copperHex;
        const mat = isHood || !isSill ? 'forged_metal' : 'ashlar';
        if (axis === 'z') g.set(u, y, c, hex, mat);
        else g.set(c, y, u, hex, mat);
      }
    }
  }

  // Copper-bronze vertical & horizontal mullions
  const midY = (y0 + springY) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    const dy = Math.max(0, y - springY);
    const maxDu = dy === 0 ? halfW : Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    for (let u = centerU - maxDu; u <= centerU + maxDu; u += 1) {
      const onCenter = u === centerU;
      const onBar = detail && (y === midY || y === springY);
      if (onCenter || onBar) {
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
    hCells: height,
    tint,
  };
}

// Helper: bronze eternal-vigil wall sconce (emissive_lamp).
function placeBronzeSconce(g, x, y, z, axis, dir, bronzeHex, glowHex) {
  for (let dy = -3; dy <= 3; dy += 1) {
    g.set(x, y + dy, z, bronzeHex, 'forged_metal');
  }
  const lx = axis === 'x' ? x + dir * 3 : x;
  const lz = axis === 'z' ? z + dir * 3 : z;
  for (let s = 1; s <= 3; s += 1) {
    const px = axis === 'x' ? x + dir * s : x;
    const pz = axis === 'z' ? z + dir * s : z;
    g.set(px, y - 1, pz, bronzeHex, 'forged_metal');
  }
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      g.set(lx + dx, y - 2, lz + dz, bronzeHex, 'forged_metal');
      g.set(lx + dx, y + 3, lz + dz, bronzeHex, 'forged_metal');
    }
  }
  for (let dy = -1; dy <= 2; dy += 1) {
    g.set(lx, y + dy, lz, glowHex, 'emissive_lamp');
  }
}

// Helper: gilded horizontal tapestry/banner rod.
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
    id: 'south_bronze_vault_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'sanctum_vaulthouse',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bronze_vault_station',
      kind: 'station',
      domain: 'sanctum_vault',
      socket: 'south_bronze_vault_portal',
      at: Object.freeze([0, 0, 3.4]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.44,10.57,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"bronze_vault_chamber","floorId":0,"floorY":0,"ceiling":3.8,"kind":"vault_chamber","x":0,"z":0,"hx":3.4,"hz":3}],"connectors":[],"targets":[{"id":"target_vault_chamber","kind":"vault","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"bronze_vault_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"bronze_vault_chamber","floorId":0,"floorY":0,"ceiling":3.8,"kind":"vault_chamber","x":-1.5585,"z":0,"hx":1.8415,"hz":3},{"roomId":"bronze_vault_chamber_alcove","floorId":0,"floorY":0,"ceiling":3.8,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":3}],"connectors":[{"id":"door_alt_bronze_vault_chamber_alcove","kind":"doorway","from":"bronze_vault_chamber","to":"bronze_vault_chamber_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"target_vault_chamber","kind":"vault","at":[-1.5585,0,0]},{"id":"bronze_vault_chamber_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"bronze_vault_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Imperial Deepwell Sanctum Palette (only 3 voxel materials: default, forged_metal, emissive_lamp)
  const BASALT_DEEP = 0x22262e;
  const BASALT_DARK = 0x323842;
  const STONE_MID = 0x4b525e;
  const STONE_LIGHT = 0x67707e;
  const COPPER_PATINA = 0x4a7267;
  const COPPER_DARK = 0x36574f;
  const BRONZE_GOLD = 0xb58d46;
  const BRONZE_AGED = 0x866734;
  const IRON_DARK = 0x393f48;
  const VIGIL_GLOW = 0xffca68;

  const plinthShader = qPaint('ashlar', BASALT_DARK, 17);
  const wallShader = qPaint('ashlar', STONE_MID, 19);
  const copperRoofShader = qPaint('metal', COPPER_PATINA, 11);
  const floorShader = qPaint('timber', 0x4f463c, 4);

  const wrapVault = (fn) => (u0, v0, d0, u1, v1, d1, c, k) => fn(u0, v0, d0, u1, v1, d1, c, k || (c === BRONZE_GOLD ? 'brass' : 'ashlar'));
  const frontStamp = wrapVault(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapVault(wallFrame(g, 'rear', C));
  const leftStamp = wrapVault(wallFrame(g, 'left', A));
  const rightStamp = wrapVault(wallFrame(g, 'right', B));

  // =========================================================================
  // 1. GROUNDED OBSIDIAN-BASALT VAULT PLINTH (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 5 ? 6 : y < 10 ? 4 : 2;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        const isTrim = y === GRADE - 1 && (x === A - pad || x === B + pad || z === C - pad || z === D_WALL + pad);
        g.set(x, y, z, isTrim ? BRONZE_AGED : plinthShader(x, y, z), isTrim ? 'forged_metal' : 'ashlar');
      }
    }
  }

  // =========================================================================
  // 2. TWO-STORY CUT-STONE & BRONZE-ARMORED VAULT SHELL (gy = GRADE..PLATE)
  // =========================================================================
  const WALL_T = 5;
  for (let y = GRADE; y <= PLATE; y += 1) {
    const isBronzeBand = (y >= GRADE && y <= GRADE + 4) ||
      (y >= F2_Y - 2 && y <= F2_Y + 2) ||
      (y >= PLATE - 3 && y <= PLATE);
    const isArmorPanel = y > F2_Y + 4 && y < PLATE - 5 && ((y - F2_Y) % 12 < 2);
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        const outer = t === 0;
        const hexC = outer && isBronzeBand ? BRONZE_AGED : outer && isArmorPanel ? COPPER_PATINA : wallShader(x, y, C + t);
        const hexD = outer && isBronzeBand ? BRONZE_AGED : outer && isArmorPanel ? COPPER_PATINA : wallShader(x, y, D_WALL - t);
        const matC = outer && isBronzeBand ? 'forged_metal' : (outer && isArmorPanel ? 'metal' : 'ashlar');
        const matD = outer && isBronzeBand ? 'forged_metal' : (outer && isArmorPanel ? 'metal' : 'ashlar');
        g.set(x, y, C + t, hexC, matC);
        g.set(x, y, D_WALL - t, hexD, matD);
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        const outer = t === 0;
        const hexA = outer && isBronzeBand ? BRONZE_AGED : outer && isArmorPanel ? COPPER_PATINA : wallShader(A + t, y, z);
        const hexB = outer && isBronzeBand ? BRONZE_AGED : outer && isArmorPanel ? COPPER_PATINA : wallShader(B - t, y, z);
        const matA = outer && isBronzeBand ? 'forged_metal' : (outer && isArmorPanel ? 'metal' : 'ashlar');
        const matB = outer && isBronzeBand ? 'forged_metal' : (outer && isArmorPanel ? 'metal' : 'ashlar');
        g.set(A + t, y, z, hexA, matA);
        g.set(B - t, y, z, hexB, matB);
      }
    }
  }

  // Interior Floors: F1 stone mosaic & F2 treasury floor slab (with stairwell opening on west)
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const inCenter = Math.abs(x - MID) <= 22 && Math.abs(z - MIDZ) <= 18;
      g.set(x, GRADE - 1, z, BASALT_DEEP, 'ashlar');
      g.set(x, GRADE, z, inCenter ? wallShader(x, GRADE, z) : floorShader(x, GRADE, z), inCenter ? 'ashlar' : 'timber');

      const inStairwell = x >= A + 6 && x <= A + 24 && z >= C + 12 && z <= D_WALL - 22;
      if (!inStairwell) {
        g.set(x, F2_Y, z, BASALT_DARK, 'ashlar');
        g.set(x, F2_Y + 1, z, inCenter ? BRONZE_AGED : wallShader(x, F2_Y + 1, z), inCenter && (Math.abs(x - MID) === 22 || Math.abs(z - MIDZ) === 18) ? 'forged_metal' : (inCenter ? 'forged_metal' : 'ashlar'));
      }
    }
  }

  // =========================================================================
  // 3. BRONZE-RIVETED CORNER & INTERMEDIATE STEPPED BUTTRESSES + BELT COURSE + CORNICE
  // =========================================================================
  for (const px of [A, A + 36, B - 36, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: F2_Y + 2, half: 4, stone: BASALT_DARK, trim: BRONZE_GOLD });
    steppedPier(rearStamp, { center: px, base: 0, spring: F2_Y + 2, half: 4, stone: BASALT_DARK, trim: BRONZE_GOLD });
    // Upper bronze-riveted pilaster shafts (F2_Y+3..PLATE)
    for (let y = F2_Y + 3; y <= PLATE; y += 1) {
      const isRivet = detail && (y % 8 === 0);
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let t = 1; t <= 4; t += 1) {
          const isCap = y >= PLATE - 3;
          const isEdge = Math.abs(dx) === 3 || t === 4;
          const hex = isCap || isRivet ? BRONZE_GOLD : isEdge ? COPPER_PATINA : STONE_MID;
          const mat = isCap || isRivet ? 'forged_metal' : (isEdge ? 'metal' : 'ashlar');
          g.set(px + dx, y, D_WALL + t, hex, mat);
          g.set(px + dx, y, C - t, hex, mat);
        }
      }
    }
  }
  for (const pz of [C + 2, C + 36, D_WALL - 36, D_WALL - 2]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: F2_Y + 2, half: 4, stone: BASALT_DARK, trim: BRONZE_GOLD });
    steppedPier(rightStamp, { center: pz, base: 0, spring: F2_Y + 2, half: 4, stone: BASALT_DARK, trim: BRONZE_GOLD });
    for (let y = F2_Y + 3; y <= PLATE; y += 1) {
      const isRivet = detail && (y % 8 === 0);
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let t = 1; t <= 4; t += 1) {
          const isCap = y >= PLATE - 3;
          const isEdge = Math.abs(dz) === 3 || t === 4;
          const hex = isCap || isRivet ? BRONZE_GOLD : isEdge ? COPPER_PATINA : STONE_MID;
          const mat = isCap || isRivet ? 'forged_metal' : (isEdge ? 'metal' : 'ashlar');
          g.set(A - t, y, pz + dz, hex, mat);
          g.set(B + t, y, pz + dz, hex, mat);
        }
      }
    }
  }

  // Projecting Mid-Story Bronze Belt Course & Upper Corbeled Cornice on ALL 4 Faces
  for (let x = A - 5; x <= B + 5; x += 1) {
    for (let t = 1; t <= 4; t += 1) {
      g.set(x, F2_Y, D_WALL + t, t === 4 ? BRONZE_GOLD : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(x, F2_Y + 1, D_WALL + t, BRONZE_AGED, 'forged_metal');
      g.set(x, F2_Y, C - t, t === 4 ? BRONZE_GOLD : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(x, F2_Y + 1, C - t, BRONZE_AGED, 'forged_metal');
    }
    for (let step = 0; step < 3; step += 1) {
      const y = PLATE - 6 + step * 2;
      const out = 3 + step * 2;
      if ((x % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          const hex = step === 2 && t >= out - 1 ? BRONZE_GOLD : COPPER_DARK;
          const mat = step === 2 && t >= out - 1 ? 'forged_metal' : 'metal';
          g.set(x, y, D_WALL + t, hex, mat);
          g.set(x, y + 1, D_WALL + t, hex, mat);
          g.set(x, y, C - t, hex, mat);
          g.set(x, y + 1, C - t, hex, mat);
        }
      }
    }
  }
  for (let z = C - 5; z <= D_WALL + 5; z += 1) {
    for (let t = 1; t <= 4; t += 1) {
      g.set(A - t, F2_Y, z, t === 4 ? BRONZE_GOLD : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(A - t, F2_Y + 1, z, BRONZE_AGED, 'forged_metal');
      g.set(B + t, F2_Y, z, t === 4 ? BRONZE_GOLD : STONE_LIGHT, t === 4 ? 'forged_metal' : 'ashlar');
      g.set(B + t, F2_Y + 1, z, BRONZE_AGED, 'forged_metal');
    }
    for (let step = 0; step < 3; step += 1) {
      const y = PLATE - 6 + step * 2;
      const out = 3 + step * 2;
      if ((z % 8) < 4 || step === 2) {
        for (let t = 1; t <= out; t += 1) {
          const hex = step === 2 && t >= out - 1 ? BRONZE_GOLD : COPPER_DARK;
          const mat = step === 2 && t >= out - 1 ? 'forged_metal' : 'metal';
          g.set(A - t, y, z, hex, mat);
          g.set(A - t, y + 1, z, hex, mat);
          g.set(B + t, y, z, hex, mat);
          g.set(B + t, y + 1, z, hex, mat);
        }
      }
    }
  }

  // =========================================================================
  // 4. FRONT TWIN-COLUMN BRONZE RELIEF PORTICO + CIRCULAR GEARED VAULT DOOR
  // =========================================================================
  const PORCH_X0 = MID - 24; // 84
  const PORCH_X1 = MID + 24; // 132
  const PORCH_Z1 = D_WALL + 16; // 160

  // Grounded portico plinth (gy = 0..GRADE-1)
  for (let y = 0; y < GRADE; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
      for (let x = PORCH_X0 - 3; x <= PORCH_X1 + 3; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z), 'ashlar');
      }
    }
  }
  // Ceremonial stone steps descending from portico (gy = 0..GRADE)
  for (let step = 0; step < 5; step += 1) {
    const sy = 3 + step * 2;
    const sz = PORCH_Z1 + 4 + (4 - step) * 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let x = MID - 16; x <= MID + 16; x += 1) {
        g.set(x, y, sz, y === sy ? STONE_LIGHT : plinthShader(x, y, sz), 'ashlar');
        g.set(x, y, sz + 1, y === sy ? STONE_LIGHT : plinthShader(x, y, sz + 1), 'ashlar');
      }
    }
  }
  // Twin bronze-sheathed relief columns grounded to gy = 0 (y = 0..F2_Y+2)
  for (const cx of [PORCH_X0 + 3, PORCH_X1 - 3]) {
    for (let y = 0; y <= F2_Y + 2; y += 1) {
      const hw = y < GRADE + 6 || y >= F2_Y - 4 ? 4 : 3;
      const isRing = y === GRADE + 6 || y === GRADE + 26 || y === F2_Y - 4 || y === F2_Y + 2;
      for (let dz = -hw; dz <= hw; dz += 1) {
        for (let dx = -hw; dx <= hw; dx += 1) {
          const isCore = Math.abs(dx) <= 2 && Math.abs(dz) <= 2;
          const hex = isRing ? BRONZE_GOLD : y < GRADE + 6 ? BASALT_DARK : isCore ? STONE_MID : COPPER_PATINA;
          const mat = isRing ? 'forged_metal' : (y < GRADE + 6 || isCore ? 'ashlar' : 'metal');
          g.set(cx + dx, y, PORCH_Z1 - 2 + dz, hex, mat);
        }
      }
    }
  }
  // Portico entablature & triangular bronze-rimmed pediment (y = F2_Y+3..F2_Y+18)
  for (let z = D_WALL; z <= PORCH_Z1 + 3; z += 1) {
    for (let x = PORCH_X0 - 4; x <= PORCH_X1 + 4; x += 1) {
      const dx = Math.abs(x - MID);
      const pedH = Math.max(0, 14 - Math.floor(dx * 0.5));
      for (let dy = 0; dy <= pedH; dy += 1) {
        const y = F2_Y + 3 + dy;
        const isRim = dy === 0 || dy === pedH || z === PORCH_Z1 + 3;
        g.set(x, y, z, isRim ? BRONZE_GOLD : COPPER_DARK, isRim ? 'forged_metal' : 'metal');
      }
    }
  }

  // Carve Vault Entrance Portal Arch & Mount Static Circular Geared Bronze Vault Door
  const DOOR_CY = GRADE + 22;
  const DOOR_R = 13;
  for (let y = GRADE + 1; y <= DOOR_CY + DOOR_R; y += 1) {
    const dy = y - DOOR_CY;
    const maxDx = dy <= 0 ? DOOR_R : Math.floor(Math.sqrt(Math.max(0, DOOR_R * DOOR_R - dy * dy)));
    for (let x = MID - maxDx; x <= MID + maxDx; x += 1) {
      for (let z = D_WALL - 5; z <= D_WALL + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(frontStamp, {
    center: MID,
    spring: DOOR_CY,
    radius: DOOR_R,
    thickness: 3,
    depth: 5,
    stone: STONE_LIGHT,
    joint: BASALT_DEEP,
    key: BRONZE_GOLD,
  });

  // Static Circular Geared Bronze Vault Door (recessed at z = D_WALL-1..D_WALL+3)
  for (let dy = -DOOR_R; dy <= DOOR_R; dy += 1) {
    for (let dx = -DOOR_R; dx <= DOOR_R; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 > (DOOR_R + 1) * (DOOR_R + 1)) continue;
      const r = Math.sqrt(r2);
      const y = DOOR_CY + dy;
      if (y <= GRADE) continue;
      const x = MID + dx;
      const isOuterGear = r >= DOOR_R - 1.5 && ((Math.abs(dx) + Math.abs(dy)) % 3 === 0);
      const isRimRing = r >= DOOR_R - 3.2 && r <= DOOR_R - 0.8;
      const isSpoke = (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1) && r <= DOOR_R - 2;
      const isHub = r <= 3.5;

      // Heavy bronze door plate (z = D_WALL-1..D_WALL)
      g.set(x, y, D_WALL - 1, IRON_DARK, 'forged_metal');
      g.set(x, y, D_WALL, isRimRing ? BRONZE_AGED : COPPER_DARK, 'forged_metal');

      // Raised geared wheel & bolt relief (z = D_WALL+1..D_WALL+3)
      if (isOuterGear || isRimRing || isSpoke || isHub) {
        g.set(x, y, D_WALL + 1, isHub || isRimRing ? BRONZE_GOLD : BRONZE_AGED, 'forged_metal');
        if (isHub || isSpoke || isOuterGear) {
          g.set(x, y, D_WALL + 2, BRONZE_GOLD, 'forged_metal');
        }
        if (isHub) {
          g.set(x, y, D_WALL + 3, r <= 1.5 ? VIGIL_GLOW : BRONZE_GOLD, r <= 1.5 ? 'emissive_lamp' : 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 5. REAR PROJECTING STRONGBOX APSE TOWER & SIDE PROJECTING BRONZE BUTTRESS BAYS
  // =========================================================================
  // Rear projecting strongbox apse (x = MID-22..MID+22, z = C-10..C, grounded to gy = 0)
  for (let y = 0; y <= PLATE + 2; y += 1) {
    const isBand = y === GRADE - 1 || y === F2_Y || y === F2_Y + 1 || y >= PLATE - 2;
    for (let z = C - 10; z <= C; z += 1) {
      for (let x = MID - 22; x <= MID + 22; x += 1) {
        const isShell = y < GRADE || z <= C - 7 || x <= MID - 19 || x >= MID + 19 || y >= PLATE - 2;
        if (isShell) {
          const hex = isBand ? BRONZE_GOLD : y < GRADE ? plinthShader(x, y, z) : wallShader(x, y, z);
          const mat = isBand ? 'forged_metal' : 'ashlar';
          g.set(x, y, z, hex, mat);
        } else if (y > GRADE && (y < F2_Y || y > F2_Y + 1)) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Rear apse blind arch relief & stepped copper hip roof
  archRing(wrapVault(wallFrame(g, 'rear', C - 10)), {
    center: MID,
    spring: GRADE + 26,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: STONE_LIGHT,
    joint: BASALT_DEEP,
    key: BRONZE_GOLD,
  });
  for (let step = 0; step < 6; step += 1) {
    const y = PLATE + 3 + step * 2;
    for (let z = C - 11 + step; z <= C; z += 1) {
      for (let x = MID - 23 + step * 2; x <= MID + 23 - step * 2; x += 1) {
        g.set(x, y, z, copperRoofShader(x, y, z), 'metal');
        g.set(x, y + 1, z, copperRoofShader(x, y + 1, z), 'metal');
      }
    }
  }

  // West & East Central Projecting Bronze-Ribbed Buttress Bays (z = MIDZ-14..MIDZ+14, grounded to gy = 0)
  for (const [sideX, dir] of [[A, -1], [B, 1]]) {
    for (let y = 0; y <= PLATE; y += 1) {
      const isBand = y === GRADE - 1 || y === F2_Y || y === F2_Y + 1 || y >= PLATE - 2;
      const depthOut = y < GRADE ? 8 : y < F2_Y ? 7 : 6;
      for (let z = MIDZ - 14; z <= MIDZ + 14; z += 1) {
        const isRib = Math.abs(z - MIDZ) === 14 || Math.abs(z - MIDZ) === 5;
        for (let t = 1; t <= depthOut; t += 1) {
          const hex = isBand ? BRONZE_GOLD : isRib && t === depthOut ? BRONZE_AGED : y < GRADE ? plinthShader(sideX + dir * t, y, z) : wallShader(sideX + dir * t, y, z);
          const mat = isBand || (isRib && t === depthOut) ? 'forged_metal' : 'ashlar';
          g.set(sideX + dir * t, y, z, hex, mat);
        }
      }
    }
    // Arched bronze medallion on F1 central buttress bay
    archRing(wrapVault(wallFrame(g, dir < 0 ? 'left' : 'right', sideX + dir * 7)), {
      center: MIDZ,
      spring: GRADE + 26,
      radius: 8,
      thickness: 2,
      depth: 3,
      stone: STONE_LIGHT,
      joint: BASALT_DEEP,
      key: BRONZE_GOLD,
    });
  }

  // =========================================================================
  // 6. SECOND-STORY PATINATED COPPER RIBBED VAULT DOME & LANTERN CUPOLA
  // =========================================================================
  // Stepped bronze parapet & octagonal drum (y = PLATE+1..DOME_BASE_Y)
  for (let y = PLATE + 1; y <= DOME_BASE_Y; y += 1) {
    const inset = y >= PLATE + 4 ? 4 : 0;
    for (let z = C + inset; z <= D_WALL - inset; z += 1) {
      for (let x = A + inset; x <= B - inset; x += 1) {
        const onEdge = x <= A + inset + 3 || x >= B - inset - 3 || z <= C + inset + 3 || z >= D_WALL - inset - 3;
        if (onEdge) {
          const isCap = y === PLATE + 3 || y === DOME_BASE_Y;
          g.set(x, y, z, isCap ? BRONZE_GOLD : wallShader(x, y, z), isCap ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }

  // Ribbed Patinated-Copper Vaulted Dome (y = DOME_BASE_Y+1..DOME_TOP_Y)
  const domeRx0 = (B - A) * 0.5 - 4; // 68
  const domeRz0 = (D_WALL - C) * 0.5 - 4; // 50
  const domeH = DOME_TOP_Y - DOME_BASE_Y;
  for (let y = DOME_BASE_Y + 1; y <= DOME_TOP_Y; y += 1) {
    const t = (y - DOME_BASE_Y) / domeH;
    // Graceful ogival dome profile
    const scale = Math.max(0.16, Math.cos(t * Math.PI * 0.48));
    const rx = domeRx0 * scale;
    const rz = domeRz0 * scale;
    const x0 = Math.floor(MID - rx);
    const x1 = Math.ceil(MID + rx);
    const z0 = Math.floor(MIDZ - rz);
    const z1 = Math.ceil(MIDZ + rz);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - MID) / Math.max(1, rx);
        const nz = (z - MIDZ) / Math.max(1, rz);
        // Superellipse (n=2.6) for stately imperial vault-dome curvature
        const dNorm = Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(nz), 2.6);
        if (dNorm <= 1.0) {
          const onAxisRib = Math.abs(nx) < 0.08 || Math.abs(nz) < 0.08;
          const onDiagRib = Math.abs(Math.abs(nx) - Math.abs(nz)) < 0.1;
          const isRing = y === DOME_BASE_Y + 2 || y === DOME_BASE_Y + 18 || y === DOME_TOP_Y;
          const isRib = onAxisRib || onDiagRib || isRing;
          g.set(x, y, z, isRib ? BRONZE_GOLD : copperRoofShader(x, y, z), isRib ? 'forged_metal' : 'metal');
        }
      }
    }
  }

  // Sanctum Bronze Lantern Cupola & Beacon Crown (y = DOME_TOP_Y+1..CUPOLA_TOP_Y)
  for (let y = DOME_TOP_Y + 1; y <= CUPOLA_TOP_Y; y += 1) {
    const isCap = y >= CUPOLA_TOP_Y - 5;
    const r = isCap ? Math.max(1, 9 - (y - (CUPOLA_TOP_Y - 5)) * 2) : 9;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dz * dz > r * r + 2) continue;
        const onRim = dx * dx + dz * dz >= (r - 2) * (r - 2);
        if (isCap) {
          g.set(MID + dx, y, MIDZ + dz, BRONZE_GOLD, 'forged_metal');
        } else if (onRim) {
          const isPillar = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          if (isPillar || y === DOME_TOP_Y + 1 || y === CUPOLA_TOP_Y - 6) {
            g.set(MID + dx, y, MIDZ + dz, BRONZE_GOLD, 'forged_metal');
          }
        } else if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 && y >= DOME_TOP_Y + 3 && y <= CUPOLA_TOP_Y - 7) {
          g.set(MID + dx, y, MIDZ + dz, VIGIL_GLOW, 'emissive_lamp');
        }
      }
    }
  }

  // =========================================================================
  // 7. COPPER-MULLIONED ARCHED THROUGH-WALL TRANSPARENT GLASS WINDOWS (24 PANES)
  // =========================================================================
  const TINT_AMBER = 0xd8c28c;
  const TINT_VERDIGRIS = 0x9fc2bc;
  const rawPanes = [];

  const winDefs = [
    // Front wall (6: 2 on F1 flanking portico, 4 on F2)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: GRADE + 14, halfW: 6, height: 24, outDir: 1, tint: TINT_VERDIGRIS },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 18, y0: GRADE + 14, halfW: 6, height: 24, outDir: 1, tint: TINT_VERDIGRIS },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 18, y0: F2_Y + 12, halfW: 6, height: 24, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 18, y0: F2_Y + 12, halfW: 6, height: 24, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: MID - 16, y0: F2_Y + 18, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: MID + 16, y0: F2_Y + 18, halfW: 5, height: 18, outDir: 1, tint: TINT_AMBER },

    // Rear wall (6: 2 on F1, 2 on F2 flanking apse, 2 high arched windows on F2 apse)
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 14, halfW: 6, height: 24, outDir: -1, tint: TINT_VERDIGRIS },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 14, halfW: 6, height: 24, outDir: -1, tint: TINT_VERDIGRIS },
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: F2_Y + 12, halfW: 6, height: 24, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: F2_Y + 12, halfW: 6, height: 24, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C - 9, centerU: MID - 10, y0: F2_Y + 14, halfW: 4, height: 20, outDir: -1, tint: TINT_AMBER },
    { axis: 'z', wallCoord: C - 9, centerU: MID + 10, y0: F2_Y + 14, halfW: 4, height: 20, outDir: -1, tint: TINT_AMBER },

    // West wall (6: 2 on F1, 2 on F2, 2 high windows flanking central buttress bay)
    { axis: 'x', wallCoord: A + 1, centerU: C + 20, y0: GRADE + 14, halfW: 6, height: 24, outDir: -1, tint: TINT_VERDIGRIS },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 20, y0: GRADE + 14, halfW: 6, height: 24, outDir: -1, tint: TINT_VERDIGRIS },
    { axis: 'x', wallCoord: A + 1, centerU: C + 20, y0: F2_Y + 12, halfW: 6, height: 24, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 20, y0: F2_Y + 12, halfW: 6, height: 24, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A - 6, centerU: MIDZ, y0: F2_Y + 14, halfW: 5, height: 20, outDir: -1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: C + 44, y0: F2_Y + 16, halfW: 4, height: 16, outDir: -1, tint: TINT_VERDIGRIS },

    // East wall (6: symmetric to West wall)
    { axis: 'x', wallCoord: B - 1, centerU: C + 20, y0: GRADE + 14, halfW: 6, height: 24, outDir: 1, tint: TINT_VERDIGRIS },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 20, y0: GRADE + 14, halfW: 6, height: 24, outDir: 1, tint: TINT_VERDIGRIS },
    { axis: 'x', wallCoord: B - 1, centerU: C + 20, y0: F2_Y + 12, halfW: 6, height: 24, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 20, y0: F2_Y + 12, halfW: 6, height: 24, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B + 6, centerU: MIDZ, y0: F2_Y + 14, halfW: 5, height: 20, outDir: 1, tint: TINT_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 44, y0: F2_Y + 16, halfW: 4, height: 16, outDir: 1, tint: TINT_VERDIGRIS },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveVaultWindow(
        g,
        { ...w, stoneHex: STONE_LIGHT, bronzeHex: BRONZE_GOLD, copperHex: COPPER_PATINA },
        detail
      )
    );
  }

  // =========================================================================
  // 8. TWO-STORY INTERIOR: F1 GUARD REGISTRY & STAIR + F2 RELIC CASKETS & BRONZE LOCKBOXES
  // =========================================================================
  // F1: Cut-Stone Vault Staircase ascending along West interior wall (x = A+8..A+20, z = D_WALL-24 -> C+18)
  const STAIR_STEPS = 26;
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const sy = GRADE + 1 + s * 2;
    const sz = D_WALL - 24 - s * 2;
    for (let y = GRADE + 1; y <= sy + 1; y += 1) {
      for (let x = A + 8; x <= A + 20; x += 1) {
        const isRail = x === A + 20 && y === sy + 1;
        g.set(x, y, sz, isRail ? BRONZE_GOLD : STONE_MID, isRail ? 'forged_metal' : 'ashlar');
        g.set(x, y, sz - 1, isRail ? BRONZE_GOLD : STONE_MID, isRail ? 'forged_metal' : 'ashlar');
      }
    }
    if (detail) {
      for (let ry = sy + 2; ry <= sy + 8; ry += 1) {
        if (s % 4 === 0 || ry === sy + 8) {
          g.set(A + 20, ry, sz, BRONZE_AGED, 'forged_metal');
        }
      }
    }
  }

  // F1: Guard Registration Stone Desk & Bronze Ledger Lectern (East-center)
  for (let y = GRADE + 1; y <= GRADE + 12; y += 1) {
    for (let z = MIDZ - 12; z <= MIDZ + 12; z += 1) {
      for (let x = MID + 14; x <= MID + 26; x += 1) {
        const isTop = y >= GRADE + 10;
        const isFrontTrim = x === MID + 14 && (y === GRADE + 6 || y === GRADE + 12);
        g.set(x, y, z, isFrontTrim ? BRONZE_GOLD : isTop ? STONE_LIGHT : BASALT_DARK, isFrontTrim ? 'forged_metal' : 'ashlar');
      }
    }
  }

  // F2: Central Stepped Granite Relic Dais & Three Illuminated Bronze Relic Caskets
  for (let step = 0; step < 2; step += 1) {
    const rx = 20 - step * 4;
    const rz = 12 - step * 3;
    const y0 = F2_Y + 2 + step * 3;
    for (let y = y0; y <= y0 + 2; y += 1) {
      for (let z = MIDZ - rz; z <= MIDZ + rz; z += 1) {
        for (let x = MID - rx; x <= MID + rx; x += 1) {
          const isTrim = y === y0 + 2 && (Math.abs(x - MID) === rx || Math.abs(z - MIDZ) === rz);
          g.set(x, y, z, isTrim ? BRONZE_GOLD : BASALT_DARK, isTrim ? 'forged_metal' : 'ashlar');
        }
      }
    }
  }
  for (const cx of [MID - 12, MID, MID + 12]) {
    for (let y = F2_Y + 8; y <= F2_Y + 18; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const isPed = y <= F2_Y + 12;
          const isCasket = y >= F2_Y + 13 && Math.abs(dx) <= 3 && Math.abs(dz) <= 2;
          const isLamp = y === F2_Y + 16 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
          if (isLamp) {
            g.set(cx + dx, y, MIDZ + dz, VIGIL_GLOW, 'emissive_lamp');
          } else if (isCasket) {
            g.set(cx + dx, y, MIDZ + dz, BRONZE_GOLD, 'forged_metal');
          } else if (isPed) {
            g.set(cx + dx, y, MIDZ + dz, STONE_LIGHT, 'ashlar');
          }
        }
      }
    }
  }

  // F2: Rowed Imperial Bronze Lockbox Cabinets along East interior wall
  if (detail) {
    for (const lz of [C + 20, MIDZ, D_WALL - 20]) {
      for (let y = F2_Y + 2; y <= F2_Y + 26; y += 1) {
        for (let dz = -7; dz <= 7; dz += 1) {
          for (let dx = 0; dx <= 6; dx += 1) {
            const isDoor = dx === 0 && (y % 8 === 0 || dz === 0);
            g.set(B - 12 + dx, y, lz + dz, isDoor ? BRONZE_GOLD : IRON_DARK, 'forged_metal');
          }
        }
      }
    }
  }

  // Exterior & Interior Bronze Eternal-Vigil Wall Sconces (emissive_lamp)
  placeBronzeSconce(g, PORCH_X0 + 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, PORCH_X1 - 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, A + 36, GRADE + 32, C - 4, 'z', -1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, B - 36, GRADE + 32, C - 4, 'z', -1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, A - 4, GRADE + 32, C + 36, 'x', -1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, B + 4, GRADE + 32, D_WALL - 36, 'x', 1, BRONZE_GOLD, VIGIL_GLOW);
  // Interior F1 & F2 sconces
  placeBronzeSconce(g, MID - 26, GRADE + 28, D_WALL - 6, 'z', -1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, MID + 26, GRADE + 28, D_WALL - 6, 'z', -1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, MID - 26, F2_Y + 26, C + 6, 'z', 1, BRONZE_GOLD, VIGIL_GLOW);
  placeBronzeSconce(g, MID + 26, F2_Y + 26, C + 6, 'z', 1, BRONZE_GOLD, VIGIL_GLOW);

  // =========================================================================
  // 9. GOLD-TRIMMED NAVY SANCTUM TAPESTRIES & SEAL BANNERS (16 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const SANCTUM_NAVY = 0x1e3054;
  const SEAL_CRIMSON = 0x75282c;
  const GOLD_SILK = 0xb89648;

  const clothSpecs = [
    // Front Portico & F2 Imperial Tapestries (4)
    { axis: 'z', x: PORCH_X0 + 3, yTop: F2_Y - 2, z: PORCH_Z1 + 3, outDir: 1, w: 7, h: 28, tint: SANCTUM_NAVY, phase: 0.2 },
    { axis: 'z', x: PORCH_X1 - 3, yTop: F2_Y - 2, z: PORCH_Z1 + 3, outDir: 1, w: 7, h: 28, tint: SANCTUM_NAVY, phase: 1.1 },
    { axis: 'z', x: A + 36, yTop: PLATE - 8, z: D_WALL + 4, outDir: 1, w: 6, h: 26, tint: GOLD_SILK, phase: 0.5 },
    { axis: 'z', x: B - 36, yTop: PLATE - 8, z: D_WALL + 4, outDir: 1, w: 6, h: 26, tint: GOLD_SILK, phase: 1.7 },

    // Rear Strongbox Apse & F2 Seal Long Banners (4)
    { axis: 'z', x: MID - 14, yTop: F2_Y - 2, z: C - 10, outDir: -1, w: 6, h: 26, tint: SEAL_CRIMSON, phase: 0.4 },
    { axis: 'z', x: MID + 14, yTop: F2_Y - 2, z: C - 10, outDir: -1, w: 6, h: 26, tint: SEAL_CRIMSON, phase: 1.4 },
    { axis: 'z', x: A + 36, yTop: PLATE - 8, z: C - 4, outDir: -1, w: 6, h: 26, tint: SANCTUM_NAVY, phase: 0.8 },
    { axis: 'z', x: B - 36, yTop: PLATE - 8, z: C - 4, outDir: -1, w: 6, h: 26, tint: SANCTUM_NAVY, phase: 2.0 },

    // West & East Exterior Sanctum Banners (4)
    { axis: 'x', x: A - 4, yTop: PLATE - 8, z: C + 36, outDir: -1, w: 6, h: 26, tint: SANCTUM_NAVY, phase: 0.3 },
    { axis: 'x', x: A - 4, yTop: PLATE - 8, z: D_WALL - 36, outDir: -1, w: 6, h: 26, tint: SEAL_CRIMSON, phase: 1.5 },
    { axis: 'x', x: B + 4, yTop: PLATE - 8, z: C + 36, outDir: 1, w: 6, h: 26, tint: SANCTUM_NAVY, phase: 0.7 },
    { axis: 'x', x: B + 4, yTop: PLATE - 8, z: D_WALL - 36, outDir: 1, w: 6, h: 26, tint: SEAL_CRIMSON, phase: 1.9 },

    // Interior F1 & F2 Sanctum Tapestries (4)
    { axis: 'z', x: MID - 18, yTop: F2_Y - 8, z: C + 6, outDir: 1, w: 8, h: 28, tint: SANCTUM_NAVY, phase: 0.6 },
    { axis: 'z', x: MID + 18, yTop: F2_Y - 8, z: C + 6, outDir: 1, w: 8, h: 28, tint: SANCTUM_NAVY, phase: 1.6 },
    { axis: 'z', x: MID - 18, yTop: PLATE - 10, z: D_WALL - 6, outDir: -1, w: 8, h: 28, tint: GOLD_SILK, phase: 0.9 },
    { axis: 'z', x: MID + 18, yTop: PLATE - 10, z: D_WALL - 6, outDir: -1, w: 8, h: 28, tint: GOLD_SILK, phase: 2.2 },
  ];

  for (const c of clothSpecs) {
    placeBannerRod(g, c.axis, c.x, c.yTop, c.z, c.w >> 1, c.outDir, BRONZE_GOLD);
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
    culture: 'deepwell_imperial_sanctum',
    wealthTier: 4,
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
