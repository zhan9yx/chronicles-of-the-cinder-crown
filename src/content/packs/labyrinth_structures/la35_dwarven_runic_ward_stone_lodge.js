/**
 * @file src/content/packs/labyrinth_structures/la35_dwarven_runic_ward_stone_lodge.js
 * Session 4 LA35 #1: `c1_lab_dwarven_runic_ward_stone_lodge` (矮人符文护界双层石邸).
 * Authentic 2-story underground labyrinth dwarven runic ward stone lodge (`VS = 1/16`,
 * `GRADE = 14`, `minY = -0.875m`) with heavy geometric basalt and granite ashlar masonry,
 * bronze runic inlay bands, stepped angled dwarven gables, stone shield capitals, a deeply
 * recessed arched entry porch, a recessed 2F colonnaded sentry gallery, hanging dwarven clan
 * tapestries and ward banners (`clothParts >= 12`, `pin: 'top'`), bronze-mullioned through-wall
 * transparent glass windows (`glassPanes >= 18`), runic wall lanterns (`emissive_lamp`),
 * and a 2-story interior with council hall, central runic ward stone dais, forged-bronze hearth
 * with continuous hollow chimney flue (`facilities.hearths`), and wood-and-stone staircase.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_dwarven_runic_ward_stone_lodge';

const VS = 1 / 16; // 0.0625m
const W = 224;
const H = 220;
const D = 192;

const A = 32;
const B = 192;
const C = 32;
const D_WALL = 136;
const MID = 112;
const MIDZ = 84;

const GRADE = 14;
const FLOOR2 = 64; // 1F clear height: 48 cells (3.0m)
const PLATE = 116; // 2F clear height: 50 cells (3.125m)
const RIDGE_RISE = 44; // Roof ridge at y = 160

const HEARTH_X = MID - 26; // 86
const CHIMNEY_TOP_Y = PLATE + RIDGE_RISE + 20; // 180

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
      id: 'dwarven_council_hall_hearth',
      kind: 'forged_bronze_stone_hearth',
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
  shortName: 'dwarven_runic_ward_stone_lodge',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
  facilities,
});

// Calm axis-aligned dwarven masonry, dark slate, and bronze-ribbed roof shaders.
function dwarvenAshlar(lowHex, highHex) {
  const midHex = shadeColorHex(highHex, 0.93);
  return (x, y, z) => {
    const row = y >> 4;
    const col = ((x >> 5) + (z >> 5) + (row & 1)) & 1;
    return (row & 1) ? (col ? highHex : midHex) : (col ? midHex : lowHex);
  };
}

function slateRibRoof(baseHex, ribHex) {
  const loHex = shadeColorHex(baseHex, 0.89);
  return (x, y, z = 0) => {
    if ((x & 15) === 0 || (x & 15) === 1) return ribHex;
    return ((y >> 3) & 1) ? baseHex : loHex;
  };
}

function oakPlankTone(baseHex) {
  const loHex = shadeColorHex(baseHex, 0.91);
  return (x, y, z) => (((x >> 3) + (z >> 3)) & 1 ? baseHex : loHex);
}

function solidBand(baseHex) {
  const loHex = shadeColorHex(baseHex, 0.93);
  return (x, y, z = 0) => ((y >> 4) & 1 ? baseHex : loHex);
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
  const xMin = mapper.toX(A + 5);
  const xMax = mapper.toX(B - 5);
  const zMin = mapper.toZ(C + 5);
  const zMax = mapper.toZ(D_WALL - 5);
  const f0Y = mapper.toY(GRADE);
  const f1Y = mapper.toY(FLOOR2 + 1);
  const clearH1 = +((FLOOR2 - GRADE - 2) * VS).toFixed(4);
  const clearH2 = +((PLATE - FLOOR2 - 2) * VS).toFixed(4);

  return Object.freeze({
    storyHeightsMeters: Object.freeze([clearH1, clearH2]),
    rooms: Object.freeze([
      Object.freeze({
        id: 'dwarven_council_and_ward_hall',
        name: '矮人议事与护界石台厅',
        floor: 0,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f0Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f0Y + clearH1).toFixed(4), z: zMax }),
        }),
        features: Object.freeze([
          'central_runic_ward_stone_dais',
          'forged_bronze_hearth_with_hollow_flue',
          'clan_wall_tapestries',
          'wood_and_stone_staircase',
        ]),
      }),
      Object.freeze({
        id: 'upper_ward_archive_chamber',
        name: '二层符文典籍与值守厅',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: xMin, y: f1Y, z: zMin }),
          max: Object.freeze({ x: xMax, y: +(f1Y + clearH2).toFixed(4), z: mapper.toZ(D_WALL - 15) }),
        }),
        features: Object.freeze([
          'carved_rune_tablet_shelves',
          'hollow_chimney_breast_shaft',
          'runic_wall_lanterns',
        ]),
      }),
      Object.freeze({
        id: 'recessed_sentry_gallery',
        name: '二层内退哨廊',
        floor: 1,
        bounds: Object.freeze({
          min: Object.freeze({ x: mapper.toX(A + 34), y: f1Y, z: mapper.toZ(D_WALL - 14) }),
          max: Object.freeze({ x: mapper.toX(B - 34), y: +(f1Y + clearH2).toFixed(4), z: mapper.toZ(D_WALL) }),
        }),
        features: Object.freeze([
          'crenellated_stone_parapet',
          'shield_capital_colonnade',
          'hanging_ward_banners',
        ]),
      }),
    ]),
    doors: Object.freeze([
      Object.freeze({
        id: 'front_runic_arched_portal',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f0Y, z: mapper.toZ(D_WALL) }),
        widthM: +(28 * VS).toFixed(4),
        heightM: +(38 * VS).toFixed(4),
      }),
      Object.freeze({
        id: 'upper_sentry_gallery_door',
        face: 'front',
        position: Object.freeze({ x: mapper.toX(MID), y: f1Y, z: mapper.toZ(D_WALL - 14) }),
        widthM: +(20 * VS).toFixed(4),
        heightM: +(32 * VS).toFixed(4),
      }),
    ]),
    stairs: Object.freeze([
      Object.freeze({
        id: 'west_council_staircase',
        fromFloor: 0,
        toFloor: 1,
        start: Object.freeze({ x: mapper.toX(A + 16), y: f0Y, z: mapper.toZ(D_WALL - 24) }),
        end: Object.freeze({ x: mapper.toX(A + 16), y: f1Y, z: mapper.toZ(C + 20) }),
        widthM: +(16 * VS).toFixed(4),
      }),
    ]),
  });
}

export const interiorMeta = buildInteriorMeta({
  toX: (x) => +((x - MID) * VS).toFixed(4),
  toY: (y) => +((y - GRADE) * VS).toFixed(4),
  toZ: (z) => +((z - MIDZ) * VS).toFixed(4),
});

// Helper: paint a stepped dwarven stone shield capital at (cx, y0, cz).
function placeShieldCapital(g, cx, y0, cz, facingAxis, dir, stoneHex, bronzeHex, detail) {
  for (let dy = 0; dy < 7; dy += 1) {
    const hw = dy < 2 ? 3 : dy < 5 ? 4 : 5;
    for (let d = -hw; d <= hw; d += 1) {
      for (let t = 0; t < 4; t += 1) {
        const isEdge = Math.abs(d) === hw || dy === 0 || dy === 6;
        const hex = isEdge ? bronzeHex : stoneHex;
        const mat = isEdge ? 'forged_metal' : undefined;
        if (facingAxis === 'z') {
          g.set(cx + d, y0 + dy, cz + dir * t, hex, mat);
        } else {
          g.set(cx + dir * t, y0 + dy, cz + d, hex, mat);
        }
      }
    }
  }
  if (detail) {
    for (let dy = 2; dy <= 4; dy += 1) {
      const s = dy === 3 ? 2 : 1;
      for (let d = -s; d <= s; d += 1) {
        if (facingAxis === 'z') {
          g.set(cx + d, y0 + dy, cz + dir * 4, bronzeHex, 'forged_metal');
        } else {
          g.set(cx + dir * 4, y0 + dy, cz + d, bronzeHex, 'forged_metal');
        }
      }
    }
  }
}

// Helper: carved bronze runic frieze block along a horizontal belt.
function paintRunicBelt(g, x0, x1, z0, z1, y0, stoneHex, bronzeHex, axis) {
  for (let y = y0; y <= y0 + 4; y += 1) {
    const isTrim = y === y0 || y === y0 + 4;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (isTrim) {
          g.set(x, y, z, bronzeHex, 'forged_metal');
        } else {
          const u = axis === 'x' ? x : z;
          const m = ((u % 8) + 8) % 8;
          const isRune =
            (y === y0 + 2 && (m === 2 || m === 3 || m === 4 || m === 5)) ||
            ((y === y0 + 1 || y === y0 + 3) && (m === 2 || m === 5));
          g.set(x, y, z, isRune ? bronzeHex : stoneHex, isRune ? 'forged_metal' : undefined);
        }
      }
    }
  }
}

// Helper: wall-mounted dwarven runic lantern (forged bronze bracket + emissive_lamp core).
function placeRunicLantern(g, x, y, z, axis, dir, bronzeHex, glowHex) {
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
    g.set(lx, y + dy, lz, glowHex, 'emissive_lamp');
  }
}

// Helper: through-wall bronze-mullioned window with stepped stone hood and sill, returning glass pane descriptor.
function carveDwarvenWindow(g, opts, detail) {
  const { axis, wallCoord, centerU, y0, halfW, height, outDir, stoneHex, trimHex, bronzeHex, tint } = opts;
  const y1 = y0 + height;
  const u0 = centerU - halfW;
  const u1 = centerU + halfW;

  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      for (let t = -3; t <= 3; t += 1) {
        if (axis === 'z') {
          g.clear(u, y, wallCoord + t);
        } else {
          g.clear(wallCoord + t, y, u);
        }
      }
    }
  }

  for (let y = y0 - 2; y <= y1 + 3; y += 1) {
    const extraW = y > y1 ? 2 : y < y0 ? 2 : 1;
    for (let u = u0 - extraW; u <= u1 + extraW; u += 1) {
      const inHole = y >= y0 && y <= y1 && u >= u0 && u <= u1;
      if (inHole) continue;
      const isHoodOrSill = y > y1 || y < y0;
      const maxOut = isHoodOrSill ? 4 : 2;
      for (let t = -1; t <= maxOut; t += 1) {
        const c = wallCoord + outDir * t;
        const hex = (t === maxOut && isHoodOrSill) ? trimHex : stoneHex;
        if (axis === 'z') g.set(u, y, c, hex);
        else g.set(c, y, u, hex);
      }
    }
  }

  const midY = (y0 + y1) >> 1;
  for (let y = y0; y <= y1; y += 1) {
    for (let u = u0; u <= u1; u += 1) {
      const onRim = y === y0 || y === y1 || u === u0 || u === u1;
      const onCross = u === centerU || y === midY;
      const du = Math.abs(u - centerU);
      const dy = Math.abs(y - midY);
      const onDiamond = detail && Math.abs(du + dy - Math.min(halfW - 1, 5)) === 0;
      if (onRim || onCross || onDiamond) {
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

// Helper: bronze mounting bar for a hanging dwarven tapestry/banner.
function placeBannerBar(g, axis, x, yTop, z, halfW, outDir, bronzeHex) {
  for (let d = -halfW - 1; d <= halfW + 1; d += 1) {
    if (axis === 'z') {
      g.set(x + d, yTop, z + outDir, bronzeHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) {
        g.set(x + d, yTop, z, bronzeHex, 'forged_metal');
      }
    } else {
      g.set(x + outDir, yTop, z + d, bronzeHex, 'forged_metal');
      if (Math.abs(d) === halfW + 1) {
        g.set(x, yTop, z + d, bronzeHex, 'forged_metal');
      }
    }
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  const BASALT_LO = 0x2a2d33;
  const BASALT_HI = 0x383c44;
  const GRANITE_LO = 0x525760;
  const GRANITE_HI = 0x676d77;
  const TRIM_STONE = 0x7c828c;
  const BRONZE = 0x8f6b3e;
  const BRONZE_DARK = paint('metal', 0x6b4f2d);
  const SLATE_ROOF = 0x343a44;
  const SLATE_RIB = 0x7b5c36;
  const OAK_DARK = paint('timber', 0x5b422d);
  const OAK_FLOOR = 0x6c4f35;
  const RUNE_GLOW = 0xffb84d;
  const WARD_CORE = 0x5ce0d8;

  const plinthShader = dwarvenAshlar(BASALT_LO, BASALT_HI);
  const wallShader = dwarvenAshlar(GRANITE_LO, GRANITE_HI);
  const roofShader = slateRibRoof(SLATE_ROOF, SLATE_RIB);
  const oakShader = oakPlankTone(OAK_FLOOR);
  const hearthStoneShader = solidBand(0x3f434b);

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // =========================================================================
  // 1. GROUNDED HEAVY BASALT PLINTH & FOUNDATION (gy = 0..GRADE-1)
  // =========================================================================
  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 4 : y < 11 ? 2 : 1;
    for (let z = C - pad; z <= D_WALL + pad; z += 1) {
      for (let x = A - pad; x <= B + pad; x += 1) {
        const isCapBronze = y === GRADE - 1 && (x === A - pad || x === B + pad || z === C - pad || z === D_WALL + pad);
        if (isCapBronze) {
          g.set(x, y, z, BRONZE_DARK, 'forged_metal');
        } else {
          g.set(x, y, z, plinthShader(x, y, z));
        }
      }
    }
  }

  // =========================================================================
  // 2. MAIN 2-STORY MASONRY SHELL (1F + 2F WITH RECESSED FRONT SENTRY GALLERY)
  // =========================================================================
  const WALL_T = 4;
  const GALLERY_X0 = A + 34; // 66
  const GALLERY_X1 = B - 34; // 158
  const GALLERY_Z = D_WALL - 14; // 122

  for (let y = GRADE; y <= FLOOR2; y += 1) {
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

  for (let y = FLOOR2 + 1; y <= PLATE; y += 1) {
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, C + t, wallShader(x, y, C + t));
      }
    }
    for (let x = A; x <= B; x += 1) {
      const inGallery = x > GALLERY_X0 + 2 && x < GALLERY_X1 - 2;
      const zFace = inGallery ? GALLERY_Z : D_WALL;
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(x, y, zFace - t, wallShader(x, y, zFace - t));
      }
    }
    for (let z = GALLERY_Z; z <= D_WALL; z += 1) {
      for (let t = 0; t < 3; t += 1) {
        g.set(GALLERY_X0 + t, y, z, wallShader(GALLERY_X0 + t, y, z));
        g.set(GALLERY_X1 - t, y, z, wallShader(GALLERY_X1 - t, y, z));
      }
    }
    for (let z = C; z <= D_WALL; z += 1) {
      for (let t = 0; t < WALL_T; t += 1) {
        g.set(A + t, y, z, wallShader(A + t, y, z));
        g.set(B - t, y, z, wallShader(B - t, y, z));
      }
    }
  }

  // 1F Granite Flagstone Floor & 2F Timber-and-Stone Floor Deck
  for (let z = C + WALL_T; z <= D_WALL - WALL_T; z += 1) {
    for (let x = A + WALL_T; x <= B - WALL_T; x += 1) {
      const checker = (((x >> 3) + (z >> 3)) & 1) ? 0x454a53 : 0x3b4048;
      g.set(x, GRADE - 1, z, checker);
      g.set(x, GRADE, z, checker);
      g.set(x, FLOOR2 - 1, z, OAK_DARK);
      g.set(x, FLOOR2, z, oakShader(x, FLOOR2, z));
    }
  }
  for (let z = GALLERY_Z; z <= D_WALL; z += 1) {
    for (let x = GALLERY_X0; x <= GALLERY_X1; x += 1) {
      g.set(x, FLOOR2 - 1, z, BASALT_HI);
      g.set(x, FLOOR2, z, TRIM_STONE);
    }
  }

  // =========================================================================
  // 3. STEPPED BUTTRESS PIERS, RUNES, ENTABLATURES & SHIELD CAPITALS (ALL 4 FACES)
  // =========================================================================
  const frontRearPiersX = [A, A + 34, B - 34, B];
  for (const px of frontRearPiersX) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    placeShieldCapital(g, px, FLOOR2 - 2, D_WALL + 4, 'z', 1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, px, PLATE - 6, D_WALL + 4, 'z', 1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, px, FLOOR2 - 2, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, px, PLATE - 6, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);
  }

  const sidePiersZ = [C + 2, MIDZ, D_WALL - 2];
  for (const pz of sidePiersZ) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    placeShieldCapital(g, A - 4, FLOOR2 - 2, pz, 'x', -1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, A - 4, PLATE - 6, pz, 'x', -1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, B + 4, FLOOR2 - 2, pz, 'x', 1, TRIM_STONE, BRONZE, detail);
    placeShieldCapital(g, B + 4, PLATE - 6, pz, 'x', 1, TRIM_STONE, BRONZE, detail);
  }

  // Bronze Runic Relief Entablatures (1F/2F string course & roofline cornice on all 4 sides)
  paintRunicBelt(g, A - 2, B + 2, D_WALL, D_WALL + 3, FLOOR2 - 2, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 2, B + 2, C - 3, C, FLOOR2 - 2, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 3, A, C - 2, D_WALL + 2, FLOOR2 - 2, BASALT_HI, BRONZE, 'z');
  paintRunicBelt(g, B, B + 3, C - 2, D_WALL + 2, FLOOR2 - 2, BASALT_HI, BRONZE, 'z');

  paintRunicBelt(g, A - 3, B + 3, D_WALL, D_WALL + 4, PLATE - 4, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 3, B + 3, C - 4, C, PLATE - 4, BASALT_HI, BRONZE, 'x');
  paintRunicBelt(g, A - 4, A, C - 3, D_WALL + 3, PLATE - 4, BASALT_HI, BRONZE, 'z');
  paintRunicBelt(g, B, B + 4, C - 3, D_WALL + 3, PLATE - 4, BASALT_HI, BRONZE, 'z');

  // =========================================================================
  // 4. DEEPLY RECESSED ARCHED ENTRY PORCH & 2F SENTRY GALLERY COLONNADE
  // =========================================================================
  const PORCH_X0 = MID - 26; // 86
  const PORCH_X1 = MID + 26; // 138
  const PORCH_Z1 = D_WALL + 22; // 158
  const porchFrontStamp = wallFrame(g, 'front', PORCH_Z1);

  for (let y = 0; y < GRADE; y += 1) {
    const pad = y < 6 ? 3 : 1;
    for (let z = D_WALL; z <= PORCH_Z1 + pad; z += 1) {
      for (let x = PORCH_X0 - pad; x <= PORCH_X1 + pad; x += 1) {
        g.set(x, y, z, plinthShader(x, y, z));
      }
    }
  }
  // Entry stone stairs ascending to porch deck
  for (let step = 0; step < 6; step += 1) {
    const sy = 2 + step * 2;
    const sz0 = PORCH_Z1 + 1 + (5 - step) * 2;
    const sz1 = sz0 + 2;
    for (let y = 0; y <= sy; y += 1) {
      for (let z = sz0; z <= sz1; z += 1) {
        for (let x = MID - 16; x <= MID + 16; x += 1) {
          g.set(x, y, z, y === sy ? TRIM_STONE : plinthShader(x, y, z));
        }
      }
    }
  }
  for (const sx of [PORCH_X0 + 3, PORCH_X1 - 3]) {
    steppedPier(porchFrontStamp, { center: sx, base: 0, spring: FLOOR2 + 2, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
    placeShieldCapital(g, sx, FLOOR2 - 4, PORCH_Z1 + 3, 'z', 1, TRIM_STONE, BRONZE, detail);
  }
  for (let y = GRADE; y <= FLOOR2; y += 1) {
    for (let z = D_WALL + 1; z <= PORCH_Z1 - 4; z += 1) {
      const openSide = y >= GRADE + 12 && y <= FLOOR2 - 10 && z >= D_WALL + 5 && z <= PORCH_Z1 - 7;
      if (!openSide) {
        for (let t = 0; t < 4; t += 1) {
          g.set(PORCH_X0 + t, y, z, wallShader(PORCH_X0 + t, y, z));
          g.set(PORCH_X1 - t, y, z, wallShader(PORCH_X1 - t, y, z));
        }
      }
    }
  }
  // Bold Porch Front Archway & Stepped Stone Porch Roof Deck
  archRing(porchFrontStamp, {
    center: MID,
    spring: GRADE + 26,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });
  for (let y = FLOOR2 - 6; y <= FLOOR2 + 4; y += 1) {
    for (let z = D_WALL; z <= PORCH_Z1; z += 1) {
      for (let x = PORCH_X0 - 1; x <= PORCH_X1 + 1; x += 1) {
        const isParapet = y > FLOOR2 && (x <= PORCH_X0 + 1 || x >= PORCH_X1 - 1 || z >= PORCH_Z1 - 2);
        if (y <= FLOOR2 || isParapet) {
          const isBronzeEdge = y === FLOOR2 + 4 && isParapet;
          g.set(x, y, z, isBronzeEdge ? BRONZE : y <= FLOOR2 ? BASALT_HI : TRIM_STONE, isBronzeEdge ? 'forged_metal' : undefined);
        }
      }
    }
  }
  // Carve main 1F arched doorway through South wall into Council Hall
  for (let y = GRADE + 1; y <= GRADE + 38; y += 1) {
    const dy = Math.max(0, y - (GRADE + 24));
    const halfSpan = dy === 0 ? 14 : Math.max(4, Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dy * dy))));
    for (let x = MID - halfSpan; x <= MID + halfSpan; x += 1) {
      for (let z = D_WALL - 5; z <= D_WALL + 4; z += 1) {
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
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // 2F Recessed Sentry Gallery: Crenellated Parapet & Shield-Capital Colonnade along D_WALL
  for (let x = GALLERY_X0 + 3; x <= GALLERY_X1 - 3; x += 1) {
    const crenel = ((x - GALLERY_X0) % 10) < 6;
    const topY = crenel ? FLOOR2 + 15 : FLOOR2 + 11;
    for (let y = FLOOR2 + 1; y <= topY; y += 1) {
      for (let t = 0; t < 3; t += 1) {
        const capBronze = y === topY && t === 0;
        g.set(x, y, D_WALL - t, capBronze ? BRONZE : wallShader(x, y, D_WALL - t), capBronze ? 'forged_metal' : undefined);
      }
    }
  }
  for (const cx of [MID - 24, MID, MID + 24]) {
    for (let y = FLOOR2 + 1; y <= PLATE - 5; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 1; dz += 1) {
          g.set(cx + dx, y, D_WALL + dz, y % 12 === 0 ? BRONZE : TRIM_STONE, y % 12 === 0 ? 'forged_metal' : undefined);
        }
      }
    }
    placeShieldCapital(g, cx, PLATE - 11, D_WALL + 1, 'z', 1, TRIM_STONE, BRONZE, detail);
  }
  for (let y = PLATE - 6; y <= PLATE; y += 1) {
    for (let x = GALLERY_X0; x <= GALLERY_X1; x += 1) {
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, D_WALL - t, y === PLATE - 6 ? BRONZE : BASALT_HI, y === PLATE - 6 ? 'forged_metal' : undefined);
      }
    }
  }
  // 2F Doorway from Archive Chamber out onto Sentry Gallery
  const galleryStamp = wallFrame(g, 'front', GALLERY_Z);
  for (let y = FLOOR2 + 1; y <= FLOOR2 + 32; y += 1) {
    for (let x = MID - 10; x <= MID + 10; x += 1) {
      for (let z = GALLERY_Z - 5; z <= GALLERY_Z + 4; z += 1) {
        g.clear(x, y, z);
      }
    }
  }
  archRing(galleryStamp, {
    center: MID,
    spring: FLOOR2 + 22,
    radius: 10,
    thickness: 2,
    depth: 3,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // =========================================================================
  // 5. REAR PROJECTING CHIMNEY WITH REAL HOLLOW FLUE + CANTILEVERED ORIEL BAY
  // =========================================================================
  for (let y = 0; y <= CHIMNEY_TOP_Y; y += 1) {
    const taper = y > PLATE + 12 ? 2 : y > FLOOR2 ? 1 : 0;
    const hw = 9 - taper;
    const zOut = C - 13 + taper;
    for (let z = zOut; z <= C + 6; z += 1) {
      for (let x = HEARTH_X - hw; x <= HEARTH_X + hw; x += 1) {
        const isCollar = (y === FLOOR2 || y === PLATE || y === CHIMNEY_TOP_Y - 8 || y === CHIMNEY_TOP_Y - 1) &&
          (x === HEARTH_X - hw || x === HEARTH_X + hw || z === zOut);
        g.set(x, y, z, isCollar ? BRONZE : hearthStoneShader(x, y), isCollar ? 'forged_metal' : undefined);
      }
    }
  }
  // Chimney vented crown cap (4 corner piers so hollow flue vents cleanly)
  for (let y = CHIMNEY_TOP_Y + 1; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (const dx of [-6, 6]) {
      for (const dz of [-5, 1]) {
        g.set(HEARTH_X + dx, y, C - 4 + dz, BRONZE, 'forged_metal');
      }
    }
  }
  for (let z = C - 10; z <= C + 2; z += 1) {
    for (let x = HEARTH_X - 7; x <= HEARTH_X + 7; x += 1) {
      g.set(x, CHIMNEY_TOP_Y + 5, z, BASALT_LO);
      g.set(x, CHIMNEY_TOP_Y + 6, z, BRONZE_DARK, 'forged_metal');
    }
  }

  // Interior Forged-Bronze Hearth Surround & Empty Firebox (ZERO static fire/smoke voxels)
  for (let y = GRADE; y <= GRADE + 28; y += 1) {
    for (let z = C + 3; z <= C + 12; z += 1) {
      for (let x = HEARTH_X - 10; x <= HEARTH_X + 10; x += 1) {
        const isMantel = y >= GRADE + 24 && y <= GRADE + 27;
        g.set(x, y, z, isMantel ? BRONZE : hearthStoneShader(x, y), isMantel ? 'forged_metal' : undefined);
      }
    }
  }
  for (let y = GRADE + 1; y <= GRADE + 21; y += 1) {
    for (let z = C - 3; z <= C + 13; z += 1) {
      for (let x = HEARTH_X - 5; x <= HEARTH_X + 5; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
  // Continuous hollow chimney flue from firebox throat to chimney crown
  for (let y = GRADE + 18; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (let z = C - 7; z <= C - 1; z += 1) {
      for (let x = HEARTH_X - 3; x <= HEARTH_X + 3; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // Rear 2F Cantilevered Watch Oriel on East-Rear (x = 128..164, z = C-9..C)
  for (let step = 0; step < 6; step += 1) {
    const zMin = C - 3 - step;
    for (let x = 128; x <= 164; x += 1) {
      for (let z = zMin; z <= C; z += 1) {
        g.set(x, FLOOR2 - 6 + step, z, step === 5 ? BRONZE : BASALT_HI, step === 5 ? 'forged_metal' : undefined);
      }
    }
  }
  for (let y = FLOOR2; y <= PLATE; y += 1) {
    for (let x = 128; x <= 164; x += 1) {
      for (let z = C - 9; z <= C; z += 1) {
        const isShell = x <= 130 || x >= 162 || z <= C - 7 || y === FLOOR2 || y === PLATE;
        if (isShell) {
          g.set(x, y, z, wallShader(x, y, z));
        } else {
          g.clear(x, y, z);
        }
      }
    }
  }

  // =========================================================================
  // 6. EAST WING PROJECTING RUNIC WARD SHRINE BAY & WEST CORBEL BALCONY
  // =========================================================================
  for (let y = 0; y <= FLOOR2 + 6; y += 1) {
    for (let z = MIDZ - 18; z <= MIDZ + 18; z += 1) {
      for (let x = B; x <= B + 10; x += 1) {
        const isOuter = y < GRADE || x >= B + 8 || z <= MIDZ - 16 || z >= MIDZ + 16 || y >= FLOOR2;
        if (isOuter) {
          const isCap = y === FLOOR2 + 6;
          g.set(x, y, z, isCap ? BRONZE : y < GRADE ? plinthShader(x, y, z) : wallShader(x, y, z), isCap ? 'forged_metal' : undefined);
        }
      }
    }
  }
  const eastShrineStamp = wallFrame(g, 'right', B + 10);
  archRing(eastShrineStamp, {
    center: MIDZ,
    spring: GRADE + 26,
    radius: 10,
    thickness: 2,
    depth: 3,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });
  for (let y = GRADE + 8; y <= GRADE + 28; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const isRuneLine = dz === 0 || (Math.abs(dz) === 3 && y >= GRADE + 14 && y <= GRADE + 22);
      g.set(B + 11, y, MIDZ + dz, isRuneLine ? BRONZE : BASALT_LO, isRuneLine ? 'forged_metal' : undefined);
    }
  }

  // West 2F Corbeled Sentry Machicolation Balcony (z = MIDZ-18..MIDZ+18, x = A-9..A)
  for (let step = 0; step < 5; step += 1) {
    for (let z = MIDZ - 18; z <= MIDZ + 18; z += 1) {
      for (let x = A - 4 - step; x <= A; x += 1) {
        g.set(x, FLOOR2 - 5 + step, z, step === 4 ? BRONZE : BASALT_HI, step === 4 ? 'forged_metal' : undefined);
      }
    }
  }
  for (let y = FLOOR2 + 1; y <= FLOOR2 + 15; y += 1) {
    for (let z = MIDZ - 18; z <= MIDZ + 18; z += 1) {
      const isEdge = z <= MIDZ - 16 || z >= MIDZ + 16;
      const crenel = ((z - (MIDZ - 18)) % 8) < 5;
      if (isEdge || y <= (crenel ? FLOOR2 + 15 : FLOOR2 + 11)) {
        g.set(A - 8, y, z, y === FLOOR2 + 15 ? BRONZE : TRIM_STONE, y === FLOOR2 + 15 ? 'forged_metal' : undefined);
        g.set(A - 7, y, z, wallShader(A - 7, y, z));
      }
    }
  }

  // Rear 1F Recessed Rune-Vault Service Archway under East-Rear Oriel (x = 146) + intermediate buttress pier (x = MID + 6)
  steppedPier(rearStamp, { center: MID + 6, base: 0, spring: PLATE - 4, half: 4, stone: BASALT_HI, trim: TRIM_STONE });
  placeShieldCapital(g, MID + 6, FLOOR2 - 2, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);
  placeShieldCapital(g, MID + 6, PLATE - 6, C - 4, 'z', -1, TRIM_STONE, BRONZE, detail);

  // Recessed 1F bronze-studded rear vault door alcove at x = 146
  for (let y = GRADE + 1; y <= GRADE + 30; y += 1) {
    for (let x = 138; x <= 154; x += 1) {
      g.clear(x, y, C);
      g.clear(x, y, C + 1);
      const isStud = (y % 6 === 0 && x % 4 === 0) || x === 146;
      g.set(x, y, C + 2, isStud ? BRONZE : OAK_DARK, isStud ? 'forged_metal' : undefined);
    }
  }
  archRing(rearStamp, {
    center: 146,
    spring: GRADE + 22,
    radius: 8,
    thickness: 3,
    depth: 4,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // Sculpted dwarven mid-story horizontal bronze-and-stone rib courses on Rear, West, and East
  for (const ry of [GRADE + 24, FLOOR2 + 24]) {
    // Rear bays
    for (let x = A + 6; x <= B - 6; x += 1) {
      if (Math.abs(x - HEARTH_X) <= 10 || (ry < FLOOR2 && Math.abs(x - 146) <= 11)) continue;
      for (let t = 1; t <= 3; t += 1) {
        g.set(x, ry, C - t, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? 'forged_metal' : undefined);
        g.set(x, ry + 1, C - t, BASALT_HI);
      }
    }
    // West & East bays
    for (let z = C + 6; z <= D_WALL - 6; z += 1) {
      for (let t = 1; t <= 3; t += 1) {
        g.set(A - t, ry, z, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? 'forged_metal' : undefined);
        g.set(A - t, ry + 1, z, BASALT_HI);
        g.set(B + t, ry, z, t === 3 ? BRONZE : TRIM_STONE, t === 3 ? 'forged_metal' : undefined);
        g.set(B + t, ry + 1, z, BASALT_HI);
      }
    }
  }

  // Intermediate vertical dwarven pilaster ribs on Rear, West, and East for crisp rhythmic relief
  for (const rx of [A + 52, B - 52]) {
    for (let y = GRADE; y <= PLATE - 5; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let t = 1; t <= 3; t += 1) {
          const isBand = y % 16 === 0 && t === 3;
          g.set(rx + dx, y, C - t, isBand ? BRONZE : BASALT_HI, isBand ? 'forged_metal' : undefined);
        }
      }
    }
  }
  for (const sz of [C + 14, MIDZ - 16, MIDZ + 16, D_WALL - 14]) {
    for (let y = GRADE; y <= PLATE - 5; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let t = 1; t <= 3; t += 1) {
          const isBand = y % 16 === 0 && t === 3;
          g.set(A - t, y, sz + dz, isBand ? BRONZE : BASALT_HI, isBand ? 'forged_metal' : undefined);
          g.set(B + t, y, sz + dz, isBand ? BRONZE : BASALT_HI, isBand ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // West 1F Projecting Stone Ward Relief Niche beneath 2F Corbel Balcony (z = MIDZ-12..MIDZ+12)
  for (let y = 0; y <= FLOOR2 - 6; y += 1) {
    for (let z = MIDZ - 12; z <= MIDZ + 12; z += 1) {
      for (let x = A - 6; x <= A; x += 1) {
        const isRecess = y >= GRADE + 6 && y <= FLOOR2 - 14 && Math.abs(z - MIDZ) <= 6 && x <= A - 4;
        if (!isRecess) {
          g.set(x, y, z, y < GRADE ? plinthShader(x, y, z) : wallShader(x, y, z));
        }
      }
    }
  }
  const westNicheStamp = wallFrame(g, 'left', A - 6);
  archRing(westNicheStamp, {
    center: MIDZ,
    spring: GRADE + 24,
    radius: 7,
    thickness: 2,
    depth: 3,
    stone: TRIM_STONE,
    joint: BASALT_HI,
    key: BRONZE,
  });

  // East 2F Projecting Blind-Arcade Watch Gallery above Shrine Bay (z = MIDZ-16..MIDZ+16, gy = FLOOR2+6..PLATE-4)
  for (let y = FLOOR2 + 6; y <= PLATE - 4; y += 1) {
    for (let z = MIDZ - 16; z <= MIDZ + 16; z += 1) {
      const isPillar = Math.abs(z - MIDZ) >= 13 || Math.abs(z - MIDZ) <= 2;
      const isTop = y >= PLATE - 10;
      if (isPillar || isTop) {
        for (let x = B + 1; x <= B + 7; x += 1) {
          const isTrim = x === B + 7 && (y === PLATE - 10 || y === FLOOR2 + 7);
          g.set(x, y, z, isTrim ? BRONZE : TRIM_STONE, isTrim ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // =========================================================================
  // 7. PITCHED SLATE-AND-BRONZE ROOF + STEPPED ANGLED DWARVEN GABLES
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
    over: 5,
  });

  // Stepped Angled Dwarven Gables on West (A) and East (B) ends with bronze coping
  const halfDepth = (D_WALL - C) * 0.5;
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - MIDZ);
    const ry = PLATE + 2 + Math.round(RIDGE_RISE * Math.max(0, 1 - dist / halfDepth));
    const stepRy = Math.floor((ry - PLATE) / 6) * 6 + PLATE + 5;
    for (let y = PLATE + 1; y <= stepRy; y += 1) {
      const isCoping = y >= stepRy - 1;
      for (let t = 0; t < 4; t += 1) {
        g.set(A + t, y, z, isCoping ? BRONZE : wallShader(A + t, y, z), isCoping ? 'forged_metal' : undefined);
        g.set(B - t, y, z, isCoping ? BRONZE : wallShader(B - t, y, z), isCoping ? 'forged_metal' : undefined);
      }
    }
  }

  // Front & Rear Stepped Center Pediment Dormers
  for (const dzWall of [D_WALL, C]) {
    const dir = dzWall === D_WALL ? 1 : -1;
    for (let x = MID - 22; x <= MID + 22; x += 1) {
      const dx = Math.abs(x - MID);
      const dormH = Math.max(0, Math.floor((22 - dx) / 4) * 5 + 6);
      for (let y = PLATE + 1; y <= PLATE + dormH; y += 1) {
        const isCap = y >= PLATE + dormH - 1;
        for (let t = 0; t < 3; t += 1) {
          g.set(x, y, dzWall + dir * t, isCap ? BRONZE : wallShader(x, y, dzWall), isCap ? 'forged_metal' : undefined);
        }
      }
    }
  }

  // Re-ensure chimney stack and hollow flue pass cleanly through roof overhang
  for (let y = PLATE - 4; y <= CHIMNEY_TOP_Y + 4; y += 1) {
    for (let z = C - 7; z <= C - 1; z += 1) {
      for (let x = HEARTH_X - 3; x <= HEARTH_X + 3; x += 1) {
        g.clear(x, y, z);
      }
    }
  }

  // =========================================================================
  // 8. THROUGH-WALL REAL GLASS WINDOWS (23 PANES)
  // =========================================================================
  const GLASS_TINT = 0xa9c2cc;
  const GLASS_AMBER = 0xc9b482;
  const rawPanes = [];

  const winDefs = [
    // Front 1F flanking (2) + Front 2F flanking (2) + Front 2F recessed gallery inner (2) + Front dormer (1)
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 17, y0: GRADE + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 17, y0: GRADE + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: A + 17, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: D_WALL - 1, centerU: B - 17, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: GALLERY_Z - 1, centerU: MID - 26, y0: FLOOR2 + 12, halfW: 6, height: 20, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: GALLERY_Z - 1, centerU: MID + 26, y0: FLOOR2 + 12, halfW: 6, height: 20, outDir: 1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: D_WALL + 1, centerU: MID, y0: PLATE + 5, halfW: 5, height: 12, outDir: 1, tint: GLASS_AMBER },

    // Rear 1F (2) + Rear 2F (2) + Rear 2F Oriel (1) + Rear dormer (1)
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'z', wallCoord: C + 1, centerU: A + 18, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: C + 1, centerU: B - 18, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: C - 8, centerU: 146, y0: FLOOR2 + 12, halfW: 7, height: 20, outDir: -1, tint: GLASS_AMBER },
    { axis: 'z', wallCoord: C - 1, centerU: MID, y0: PLATE + 5, halfW: 5, height: 12, outDir: -1, tint: GLASS_AMBER },

    // West 1F (2) + West 2F (2) + West gable (1)
    { axis: 'x', wallCoord: A + 1, centerU: C + 26, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 26, y0: GRADE + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: A + 1, centerU: C + 26, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: D_WALL - 26, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: -1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: A + 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 16, outDir: -1, tint: GLASS_AMBER },

    // East 1F (2) + East 2F (2) + East gable (1)
    { axis: 'x', wallCoord: B - 1, centerU: C + 20, y0: GRADE + 12, halfW: 5, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 20, y0: GRADE + 12, halfW: 5, height: 22, outDir: 1, tint: GLASS_TINT },
    { axis: 'x', wallCoord: B - 1, centerU: C + 24, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: D_WALL - 24, y0: FLOOR2 + 12, halfW: 6, height: 22, outDir: 1, tint: GLASS_AMBER },
    { axis: 'x', wallCoord: B - 1, centerU: MIDZ, y0: PLATE + 8, halfW: 6, height: 16, outDir: 1, tint: GLASS_AMBER },
  ];

  for (const w of winDefs) {
    rawPanes.push(
      carveDwarvenWindow(
        g,
        { ...w, stoneHex: BASALT_HI, trimHex: TRIM_STONE, bronzeHex: BRONZE },
        detail
      )
    );
  }

  // =========================================================================
  // 9. RUNIC WALL LANTERNS (EMISSIVE_LAMP)
  // =========================================================================
  placeRunicLantern(g, PORCH_X0 + 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, PORCH_X1 - 3, GRADE + 30, PORCH_Z1 + 3, 'z', 1, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, MID - 24, FLOOR2 + 34, D_WALL + 2, 'z', 1, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, MID + 24, FLOOR2 + 34, D_WALL + 2, 'z', 1, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, A + 34, GRADE + 32, C - 4, 'z', -1, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, B - 34, GRADE + 32, C - 4, 'z', -1, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, A - 4, GRADE + 32, MIDZ, 'x', -1, BRONZE, RUNE_GLOW);
  placeRunicLantern(g, B + 11, GRADE + 32, MIDZ, 'x', 1, BRONZE, RUNE_GLOW);

  // =========================================================================
  // 10. INTERIOR 2 STORIES: WARD DAIS, STAIRCASE, ARCHIVE & CLAN TAPESTRIES
  // =========================================================================
  for (let step = 0; step < 3; step += 1) {
    const rx = 15 - step * 3;
    const rz = 12 - step * 2;
    const y = GRADE + 1 + step;
    for (let z = MIDZ - rz; z <= MIDZ + rz; z += 1) {
      for (let x = MID - rx; x <= MID + rx; x += 1) {
        const isTrim = Math.abs(x - MID) === rx || Math.abs(z - MIDZ) === rz;
        g.set(x, y, z, isTrim ? BRONZE : BASALT_HI, isTrim ? 'forged_metal' : undefined);
      }
    }
  }
  if (detail) {
    for (let y = GRADE + 4; y <= GRADE + 14; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const isRim = Math.abs(dx) === 4 || Math.abs(dz) === 4 || y === GRADE + 14;
          g.set(MID + dx, y, MIDZ + dz, isRim ? BRONZE : TRIM_STONE, isRim ? 'forged_metal' : undefined);
        }
      }
    }
    for (let y = GRADE + 15; y <= GRADE + 21; y += 1) {
      const r = y === GRADE + 18 ? 2 : 1;
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          g.set(MID + dx, y, MIDZ + dz, WARD_CORE, 'emissive_lamp');
        }
      }
    }
  }

  for (const cx of [MID - 32, MID + 32]) {
    for (const cz of [C + 28, D_WALL - 28]) {
      for (let y = GRADE + 1; y <= FLOOR2 - 1; y += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            const isRing = y === GRADE + 2 || y === FLOOR2 - 3;
            g.set(cx + dx, y, cz + dz, isRing ? BRONZE : BASALT_HI, isRing ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }

  // Wood-and-Stone Staircase along West interior wall
  for (let z = C + 18; z <= D_WALL - 20; z += 1) {
    for (let x = A + 7; x <= A + 25; x += 1) {
      g.clear(x, FLOOR2 - 1, z);
      g.clear(x, FLOOR2, z);
    }
  }
  const STAIR_STEPS = 24;
  for (let i = 0; i < STAIR_STEPS; i += 1) {
    const sy = GRADE + 1 + i * 2;
    const sz = D_WALL - 24 - i * 2;
    for (let x = A + 8; x <= A + 24; x += 1) {
      const isStringer = x === A + 8 || x === A + 24;
      g.set(x, sy, sz, isStringer ? BASALT_HI : OAK_FLOOR);
      g.set(x, sy, sz - 1, isStringer ? BASALT_HI : OAK_FLOOR);
      g.set(x, sy - 1, sz, isStringer ? BASALT_HI : OAK_DARK);
    }
    if (detail && (i % 4 === 0)) {
      for (let ry = sy + 1; ry <= sy + 10; ry += 1) {
        g.set(A + 24, ry, sz, BRONZE, 'forged_metal');
      }
    }
  }

  // 2F Carved Rune Archive Shelves along East interior wall
  if (detail) {
    for (const sz of [C + 26, MIDZ, D_WALL - 28]) {
      for (let y = FLOOR2 + 1; y <= FLOOR2 + 24; y += 1) {
        for (let z = sz - 6; z <= sz + 6; z += 1) {
          const isShelf = y % 6 === 0 || z === sz - 6 || z === sz + 6;
          if (isShelf) {
            for (let x = B - 12; x <= B - 5; x += 1) {
              g.set(x, y, z, y % 12 === 0 ? BRONZE : OAK_DARK, y % 12 === 0 ? 'forged_metal' : undefined);
            }
          }
        }
      }
    }
  }

  // =========================================================================
  // 11. HANGING DWARVEN CLAN TAPESTRIES & WARD BANNERS (14 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const CRIMSON = 0x7c2323;
  const ROYAL_BLUE = 0x223b5e;
  const GOLD_OCHRE = 0x9b742c;

  const bannerSpecs = [
    { axis: 'z', x: PORCH_X0 + 3, yTop: GRADE + 42, z: PORCH_Z1 + 3, outDir: 1, w: 6, h: 18, tint: CRIMSON, phase: 0.2 },
    { axis: 'z', x: PORCH_X1 - 3, yTop: GRADE + 42, z: PORCH_Z1 + 3, outDir: 1, w: 6, h: 18, tint: CRIMSON, phase: 1.1 },
    { axis: 'z', x: MID - 34, yTop: PLATE - 7, z: D_WALL + 2, outDir: 1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 0.5 },
    { axis: 'z', x: MID - 12, yTop: PLATE - 7, z: D_WALL + 2, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 1.4 },
    { axis: 'z', x: MID + 12, yTop: PLATE - 7, z: D_WALL + 2, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 2.1 },
    { axis: 'z', x: MID + 34, yTop: PLATE - 7, z: D_WALL + 2, outDir: 1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 2.8 },
    { axis: 'z', x: A + 34, yTop: PLATE - 7, z: C - 4, outDir: -1, w: 6, h: 20, tint: CRIMSON, phase: 0.7 },
    { axis: 'z', x: B - 34, yTop: PLATE - 7, z: C - 4, outDir: -1, w: 6, h: 20, tint: CRIMSON, phase: 1.9 },
    { axis: 'x', x: A - 4, yTop: PLATE - 7, z: C + 12, outDir: -1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 0.4 },
    { axis: 'x', x: A - 4, yTop: PLATE - 7, z: D_WALL - 12, outDir: -1, w: 6, h: 20, tint: ROYAL_BLUE, phase: 1.6 },
    { axis: 'x', x: B + 4, yTop: PLATE - 7, z: C + 12, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 0.9 },
    { axis: 'x', x: B + 4, yTop: PLATE - 7, z: D_WALL - 12, outDir: 1, w: 6, h: 20, tint: GOLD_OCHRE, phase: 2.3 },
    { axis: 'z', x: MID + 24, yTop: FLOOR2 - 8, z: C + 5, outDir: 1, w: 8, h: 24, tint: CRIMSON, phase: 0.3 },
    { axis: 'z', x: A + 42, yTop: FLOOR2 - 8, z: C + 5, outDir: 1, w: 8, h: 24, tint: ROYAL_BLUE, phase: 1.2 },
  ];

  for (const b of bannerSpecs) {
    placeBannerBar(g, b.axis, b.x, b.yTop, b.z, b.w >> 1, b.outDir, BRONZE);
  }

  // =========================================================================
  // 12. MEASURE OCCUPIED GRID, MAP METADATA & FINISH WITH STRICT Y-SHIFT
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
    bannerSpecs.map((b) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(b.axis === 'x' ? b.x + b.outDir * 1.5 : b.x),
          mapper.toY(b.yTop - b.h * 0.5),
          mapper.toZ(b.axis === 'z' ? b.z + b.outDir * 1.5 : b.z),
        ]),
        size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
        ...(b.axis === 'x' ? { rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]) } : {}),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.07,
        phase: b.phase,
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
    culture: 'dwarven_labyrinth',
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
    id: 'sock_dwarven_ward_lodge_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
  }),
  Object.freeze({
    id: 'sock_dwarven_ward_lodge_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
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
      id: 'dwarven_runic_ward_lodge_station',
      kind: 'station',
      domain: 'runic_ward',
      socket: 'sock_dwarven_ward_lodge_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,8,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"dwarven_council_and_ward_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":2.6,"floorY":0,"ceiling":6.375}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"dwarven_council_and_ward_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"dwarven_council_and_ward_hall","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":2.6,"floorY":0,"ceiling":6.375},{"roomId":"dwarven_council_and_ward_hall_alcove","floorId":0,"floorY":0,"ceiling":6.375,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":2.6}],"connectors":[{"id":"door_alt_dwarven_council_and_ward_hall_alcove","kind":"doorway","from":"dwarven_council_and_ward_hall","to":"dwarven_council_and_ward_hall_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"dwarven_council_and_ward_hall_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"dwarven_council_and_ward_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
