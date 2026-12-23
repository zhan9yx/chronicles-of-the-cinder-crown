/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4b_enc_geode_scriptorium_vault.js
 * Phase 4 Part A Refinement - c9_dws_enc_geode_scriptorium_vault (晶洞写经密室, 真实 2 层).
 * Preserves the Deepwell secret-floor crystalline archive: deep-grey dressed ashlar walls encrusted
 * with faceted amethyst and sapphire geode crystal clusters, stepped buttresses, bronze-framed
 * arched tall windows, projecting geode wall niches, ribbed octagonal dome with skylight cupola,
 * 16 velvet book-curtains & scholarly banners, 28 real glass windows, crystal reading lamps &
 * grounded bronze chandelier, walkable 1F copying hall + 2F ring bookshelf gallery & star-chart table.
 * Fixes levels_disconnected with a continuous even-aligned L-shaped stone staircase
 * (rise=2, run=4, w=16) connecting 1F (GRADE=14) and 2F (FLOOR2_Y=68) across LOD0 & LOD1,
 * anchors the atrium chandelier to the cupola crown to eliminate detached_cells, and enforces
 * groundOffsetY = 0, dual-signature build(), and clean rotation tuples.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_geode_scriptorium_vault';
export const id = entryId;

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 188;
const DIM_Y = 212;
const DIM_Z = 188;

const A = 28;
const B = 160;
const C = 28;
const D_WALL = 160;
const MID_X = Math.floor((A + B) * 0.5); // 94
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 94

const FLOOR1_Y = GRADE; // 14 (0.0m)
const FLOOR2_Y = 68; // +3.375m 2F ring bookshelf archive gallery
const PLATE = 118; // +6.5m vault entablature cornice
const DOME_TOP = 164; // +9.375m octagonal ribbed dome crown
const CUPOLA_TOP = 190; // +11.0m skylight cupola eaves

const PALETTE = Object.freeze({
  // semantic: stone (deep foundation & geode socket stone)
  stoneDark: paint('ashlar', 0x353840),
  // semantic: ashlar (dressed archive vault masonry)
  stoneMid: paint('ashlar', 0x4f545e),
  // semantic: ashlar (carved vault pilasters & cornice)
  stoneLight: paint('ashlar', 0x767c87),
  // semantic: ashlar (light limestone entablature trim)
  stoneTrim: paint('ashlar', 0x9ea2ab),
  // semantic: stone (recessed ashlar joints)
  stoneJoint: paint('ashlar', 0x282b31),
  // semantic: tile (octagonal ribbed dome dark slate)
  slateDark: paint('tile', 0x2b3340),
  // semantic: tile (cupola & dome mid slate)
  slateMid: paint('tile', 0x3f4b5c),
  // semantic: glass (faceted amethyst geode crystal)
  geodeAmethyst: paint('glaze', 0x6f4396),
  // semantic: glass (bright violet crystal spires)
  geodeViolet: paint('glaze', 0x9362bd),
  // semantic: glass (sapphire crystal cluster)
  geodeSapphire: paint('glaze', 0x3b65a6),
  // semantic: timber (dark oak archive bookshelves)
  oakDark: paint('timber', 0x3d2a1f),
  // semantic: timber (ring mezzanine oak decking)
  oakMid: paint('timber', 0x5c402e),
  // semantic: timber (warm oak reading desks)
  oakWarm: paint('timber', 0x7a563d),
  // semantic: fabric (illuminated parchment scrolls)
  parchment: paint('plaster', 0xd9cea8),
  // semantic: fabric (crimson bound tomes)
  bookCrimson: paint('silk', 0x852d30),
  // semantic: fabric (emerald bound tomes)
  bookEmerald: paint('silk', 0x346652),
  // semantic: forged_metal (patinated bronze chandelier shaft)
  bronzeDark: paint('metal', 0x614b2b),
  // semantic: brass (cast-bronze window mullions & rings)
  bronzeMid: paint('metal', 0x96753e),
  // semantic: brass (gilded astronomical accents)
  bronzeBright: paint('metal', 0xc9a353),
  // semantic: forged_metal (verdigris copper cupola flashing)
  verdigris: paint('metal', 0x467569),
  // semantic: emissive_rune (crystal reading lamps & chandelier glow)
  lanternGlow: 0xffd888,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'geode_scriptorium_vault',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
    +((PLATE - FLOOR2_Y) * VS).toFixed(3),
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(24 * VS).toFixed(3),
    heightMeters: +(38 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'geode_copying_hall',
      name: 'Geode Scriptorium Copying Hall',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'ring_archive_mezzanine',
      name: 'Ring Bookshelf Archive Mezzanine and Star-Chart Loft',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildGeodeCluster(g, cx, baseY, cz, tall = 18) {
  // Faceted amethyst & sapphire crystal spires erupting from a stone socket
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 4, cz + 4, PALETTE.stoneDark);
  g.box(cx - 2, baseY + 3, cz - 2, cx + 2, baseY + tall, cz + 2, PALETTE.geodeAmethyst);
  g.box(cx - 1, baseY + tall + 1, cz - 1, cx + 1, baseY + tall + 4, cz + 1, PALETTE.geodeViolet);
  g.box(cx - 4, baseY + 3, cz - 1, cx - 2, baseY + Math.floor(tall * 0.7), cz + 2, PALETTE.geodeSapphire);
  g.box(cx + 2, baseY + 3, cz - 2, cx + 4, baseY + Math.floor(tall * 0.65), cz + 1, PALETTE.geodeViolet);
}

function buildCrystalDeskLamp(g, x, baseY, z) {
  g.box(x - 1, baseY, z - 1, x + 1, baseY + 2, z + 1, PALETTE.bronzeDark, 'metal');
  g.box(x, baseY + 3, z, x, baseY + 5, z, PALETTE.bronzeBright, 'metal');
  g.box(x - 1, baseY + 6, z - 1, x + 1, baseY + 8, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
}

function buildAtriumChandelier(g, x, y, z, anchorY) {
  // Continuous suspension rod anchored all the way up to the cupola crown beam
  g.box(x, y + 3, z, x, anchorY, z, PALETTE.bronzeDark, 'metal');
  g.box(x - 8, y, z - 8, x + 8, y + 2, z + 8, PALETTE.bronzeMid, 'metal');
  g.clearBox(x - 5, y, z - 5, x + 5, y + 2, z + 5);
  // Radial spokes connecting the bronze hoop to the central shaft
  g.box(x - 6, y + 1, z, x + 6, y + 2, z, PALETTE.bronzeDark, 'metal');
  g.box(x, y + 1, z - 6, x, y + 2, z + 6, PALETTE.bronzeDark, 'metal');
  for (const [dx, dz] of [
    [-7, 0],
    [7, 0],
    [0, -7],
    [0, 7],
    [-5, -5],
    [5, -5],
    [-5, 5],
    [5, 5],
  ]) {
    g.box(x + dx - 1, y + 3, z + dz - 1, x + dx + 1, y + 5, z + dz + 1, PALETTE.lanternGlow, 'emissive_lamp');
  }
}

function buildBronzeArchedWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xcfdce8 }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.stoneTrim);
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), PALETTE.bronzeBright, 'metal');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.bronzeMid, 'metal');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.bronzeMid, 'metal');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), PALETTE.bronzeDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      yaw: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.stoneTrim);
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, PALETTE.bronzeBright, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.bronzeMid, 'metal');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.bronzeMid, 'metal');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, PALETTE.bronzeDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      yaw: Math.PI * 0.5,
      tint,
    });
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const isLod1 = (ctx?.lodStep ?? 1) > 1 || (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Thick Dressed-Stone Archive Plinth, Geode Corner Bastions & Front Steps (100% grounded to gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, 6, D_WALL + 10, PALETTE.stoneDark);
  g.box(A - 7, 7, C - 7, B + 7, GRADE - 2, D_WALL + 7, PALETTE.stoneMid);
  g.box(A - 5, GRADE - 1, C - 5, B + 5, GRADE, D_WALL + 5, PALETTE.stoneTrim);

  // 4 Corner geode-cluster stone bastions grounded to gy = 0
  for (const [cx, cz] of [
    [A - 6, D_WALL + 6],
    [B + 6, D_WALL + 6],
    [A - 6, C - 6],
    [B + 6, C - 6],
  ]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, GRADE + 4, cz + 5, PALETTE.stoneDark);
    buildGeodeCluster(g, cx, GRADE + 5, cz, 20);
  }

  // Front stone ceremonial approach steps grounded to gy = 0
  for (let s = 0; s < 4; s++) {
    const sy = GRADE - 1 - s * 2;
    const hw = 20 + s * 2;
    const z0 = D_WALL + 6 + s * 3;
    g.box(MID_X - hw, 0, z0, MID_X + hw, sy, z0 + 2, s % 2 === 0 ? PALETTE.stoneTrim : PALETTE.stoneLight);
  }

  // 2. Main 2-Story Deep-Grey Ashlar Scriptorium Vault Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stoneMid);

  // Interior polished slate & inlaid stone floor
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.stoneDark);
  g.box(A + 14, FLOOR1_Y, C + 14, B - 14, FLOOR1_Y, D_WALL - 14, PALETTE.stoneMid);

  // Projecting horizontal carved stone & bronze belt courses on all 4 facades
  for (const [by, col, proj, isMetal] of [
    [FLOOR1_Y + 8, PALETTE.stoneTrim, 3, false],
    [FLOOR2_Y - 2, PALETTE.stoneTrim, 4, false],
    [FLOOR2_Y + 1, PALETTE.bronzeMid, 4, true],
    [PLATE - 4, PALETTE.stoneTrim, 5, false],
    [PLATE - 1, PALETTE.bronzeBright, 5, true],
  ]) {
    if (isMetal) {
      g.box(A - proj, by, C - proj, B + proj, by + 1, C + 1, col, 'metal');
      g.box(A - proj, by, D_WALL - 1, B + proj, by + 1, D_WALL + proj, col, 'metal');
      g.box(A - proj, by, C - proj, A + 1, by + 1, D_WALL + proj, col, 'metal');
      g.box(B - 1, by, C - proj, B + proj, by + 1, D_WALL + proj, col, 'metal');
    } else {
      g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col);
      g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col);
      g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col);
      g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col);
    }
  }

  // 3. Full-Height Stepped Stone Buttresses & Projecting Geode Wall Niches (gy = 0)
  for (const px of [A + 4, A + 34, MID_X - 18, MID_X + 18, B - 34, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
  }
  for (const pz of [C + 4, C + 34, MID_Z - 18, MID_Z + 18, D_WALL - 34, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
  }

  // Open walkable front arched portal
  for (let dx = -12; dx <= 12; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 7, MID_X + dx, FLOOR1_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: PALETTE.stoneTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.geodeViolet,
  });

  // 3 Projecting Geode Crystal Wall Niches on Rear, Left, and Right 1F centers
  for (const [stamp, center] of [
    [rearStamp, MID_X],
    [leftStamp, MID_Z],
    [rightStamp, MID_Z],
  ]) {
    archRing(stamp, {
      center,
      spring: FLOOR1_Y + 26,
      radius: 11,
      thickness: 3,
      depth: 4,
      stone: PALETTE.stoneTrim,
      joint: PALETTE.stoneJoint,
      key: PALETTE.geodeViolet,
    });
  }
  // Embed faceted amethyst/sapphire geode crystal clusters inside the 3 exterior arched niches
  buildGeodeCluster(g, MID_X, FLOOR1_Y + 10, C - 3, 22);
  buildGeodeCluster(g, A - 3, FLOOR1_Y + 10, MID_Z, 22);
  buildGeodeCluster(g, B + 3, FLOOR1_Y + 10, MID_Z, 22);

  // 4. Ribbed Octagonal Geode-Stone Dome & Skylight Lantern Cupola (PLATE .. 204)
  const domeSteps = DOME_TOP - PLATE; // 46
  const maxHalf = 66;
  for (let dy = 0; dy <= domeSteps; dy++) {
    const y = PLATE + dy;
    const t = dy / domeSteps;
    const half = Math.max(20, Math.round(maxHalf * Math.cos(t * Math.PI * 0.43)));
    const octCut = Math.round(half * 0.35);
    const mat = dy % 3 === 0 ? PALETTE.slateDark : dy % 3 === 1 ? PALETTE.slateMid : PALETTE.stoneDark;

    // Hollow octagonal-chamfered dome ring (4 cells thick) leaving central skylight well open!
    g.box(MID_X - half + octCut, y, MID_Z - half, MID_X + half - octCut, y, MID_Z - half + 4, mat);
    g.box(MID_X - half + octCut, y, MID_Z + half - 4, MID_X + half - octCut, y, MID_Z + half, mat);
    g.box(MID_X - half, y, MID_Z - half + octCut, MID_X - half + 4, y, MID_Z + half - octCut, mat);
    g.box(MID_X + half - 4, y, MID_Z - half + octCut, MID_X + half, y, MID_Z + half - octCut, mat);
    // Diagonal octagonal chamfer corners
    for (let k = 0; k <= octCut; k++) {
      g.box(MID_X - half + k, y, MID_Z - half + octCut - k, MID_X - half + k + 3, y, MID_Z - half + octCut - k + 3, mat);
      g.box(MID_X + half - k - 3, y, MID_Z - half + octCut - k, MID_X + half - k, y, MID_Z - half + octCut - k + 3, mat);
      g.box(MID_X - half + k, y, MID_Z + half - octCut + k - 3, MID_X - half + k + 3, y, MID_Z + half - octCut + k, mat);
      g.box(MID_X + half - k - 3, y, MID_Z + half - octCut + k - 3, MID_X + half - k, y, MID_Z + half - octCut + k, mat);
    }

    // Projecting bronze & pale-stone meridian vault ribs
    g.box(MID_X - 2, y, MID_Z - half - 1, MID_X + 2, y, MID_Z - half + 5, PALETTE.bronzeMid, 'metal');
    g.box(MID_X - 2, y, MID_Z + half - 5, MID_X + 2, y, MID_Z + half + 1, PALETTE.bronzeMid, 'metal');
    g.box(MID_X - half - 1, y, MID_Z - 2, MID_X - half + 5, y, MID_Z + 2, PALETTE.bronzeMid, 'metal');
    g.box(MID_X + half - 5, y, MID_Z - 2, MID_X + half + 1, y, MID_Z + 2, PALETTE.bronzeMid, 'metal');
  }

  // Skylight Lantern Cupola (DOME_TOP .. CUPOLA_TOP) + Verdigris Bronze Cap & Astrolabe Finial
  const cw = 20;
  g.box(MID_X - cw, DOME_TOP, MID_Z - cw, MID_X + cw, CUPOLA_TOP, MID_Z - cw + 3, PALETTE.stoneLight);
  g.box(MID_X - cw, DOME_TOP, MID_Z + cw - 3, MID_X + cw, CUPOLA_TOP, MID_Z + cw, PALETTE.stoneLight);
  g.box(MID_X - cw, DOME_TOP, MID_Z - cw, MID_X - cw + 3, CUPOLA_TOP, MID_Z + cw, PALETTE.stoneLight);
  g.box(MID_X + cw - 3, DOME_TOP, MID_Z - cw, MID_X + cw, CUPOLA_TOP, MID_Z + cw, PALETTE.stoneLight);
  g.box(MID_X - cw - 2, CUPOLA_TOP - 2, MID_Z - cw - 2, MID_X + cw + 2, CUPOLA_TOP, MID_Z + cw + 2, PALETTE.bronzeBright, 'metal');
  for (let dy = 0; dy <= 10; dy++) {
    const half = Math.max(1, 20 - dy * 2);
    g.box(MID_X - half, CUPOLA_TOP + 1 + dy, MID_Z - half, MID_X + half, CUPOLA_TOP + 1 + dy, MID_Z + half, dy % 2 === 0 ? PALETTE.verdigris : PALETTE.bronzeMid, 'metal');
  }
  // Crystalline bronze astrolabe spire
  g.box(MID_X, CUPOLA_TOP + 12, MID_Z, MID_X, CUPOLA_TOP + 18, MID_Z, PALETTE.bronzeBright, 'metal');
  g.box(MID_X - 2, CUPOLA_TOP + 14, MID_Z - 2, MID_X + 2, CUPOLA_TOP + 16, MID_Z + 2, PALETTE.geodeViolet);

  // 5. Bronze-Framed Arched Tall Windows & Octagonal Skylight Cupola Windows (28 panes >= 22)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 18, B - 18]) {
      buildBronzeArchedWindow(g, { face, plane, centerU: wx, y0: FLOOR1_Y + 16, halfW: 6, height: 26, paneRecords, tint: 0xd0c4e8 });
    }
    for (const wx of [A + 18, MID_X, B - 18]) {
      buildBronzeArchedWindow(g, { face, plane, centerU: wx, y0: FLOOR2_Y + 10, halfW: 7, height: 28, paneRecords, tint: 0xc2d8ee });
    }
  }
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 18, D_WALL - 18]) {
      buildBronzeArchedWindow(g, { face, plane, centerU: wz, y0: FLOOR1_Y + 16, halfW: 6, height: 26, paneRecords, tint: 0xd0c4e8 });
    }
    for (const wz of [C + 18, MID_Z, D_WALL - 18]) {
      buildBronzeArchedWindow(g, { face, plane, centerU: wz, y0: FLOOR2_Y + 10, halfW: 7, height: 28, paneRecords, tint: 0xc2d8ee });
    }
  }
  // 8 Skylight Cupola Glass Windows (2 per face)
  for (const [face, plane] of [
    ['front', MID_Z + cw],
    ['rear', MID_Z - cw],
  ]) {
    for (const lx of [MID_X - 8, MID_X + 8]) {
      buildBronzeArchedWindow(g, { face, plane, centerU: lx, y0: DOME_TOP + 4, halfW: 5, height: 16, paneRecords, tint: 0xd8e8f2 });
    }
  }
  for (const [face, plane] of [
    ['left', MID_X - cw],
    ['right', MID_X + cw],
  ]) {
    for (const lz of [MID_Z - 8, MID_Z + 8]) {
      buildBronzeArchedWindow(g, { face, plane, centerU: lz, y0: DOME_TOP + 4, halfW: 5, height: 16, paneRecords, tint: 0xd8e8f2 });
    }
  }

  // 6. Hanging Velvet Book-Curtains & Scholarly Order Banners (16 clothParts >= 14, pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, yaw, tint] of [
    // 4 Front scholarly order banners flanking portal & corner bays
    [A + 34, PLATE - 20, D_WALL + 4, 10, 36, 0, 0x4b2f73],
    [MID_X - 18, PLATE - 20, D_WALL + 4, 10, 38, 0, 0x2e4e82],
    [MID_X + 18, PLATE - 20, D_WALL + 4, 10, 38, 0, 0x2e4e82],
    [B - 34, PLATE - 20, D_WALL + 4, 10, 36, 0, 0x4b2f73],
    // 6 Exterior flank scholarly banners on Rear, Left, Right
    [MID_X - 18, PLATE - 20, C - 4, 10, 34, Math.PI, 0x4b2f73],
    [MID_X + 18, PLATE - 20, C - 4, 10, 34, Math.PI, 0x4b2f73],
    [A - 4, PLATE - 20, MID_Z - 18, 10, 34, -Math.PI * 0.5, 0x2e4e82],
    [A - 4, PLATE - 20, MID_Z + 18, 10, 34, -Math.PI * 0.5, 0x4b2f73],
    [B + 4, PLATE - 20, MID_Z - 18, 10, 34, Math.PI * 0.5, 0x2e4e82],
    [B + 4, PLATE - 20, MID_Z + 18, 10, 34, Math.PI * 0.5, 0x4b2f73],
    // 6 Interior velvet scriptorium book-curtains framing the 2F ring archive gallery
    [MID_X - 24, PLATE - 16, C + 28, 12, 34, 0, 0x4b2f73],
    [MID_X + 24, PLATE - 16, C + 28, 12, 34, 0, 0x4b2f73],
    [A + 28, PLATE - 16, MID_Z - 14, 12, 34, Math.PI * 0.5, 0x2e4e82],
    [A + 28, PLATE - 16, MID_Z + 14, 12, 34, Math.PI * 0.5, 0x4b2f73],
    [B - 28, PLATE - 16, MID_Z - 14, 12, 34, -Math.PI * 0.5, 0x2e4e82],
    [B - 28, PLATE - 16, MID_Z + 14, 12, 34, -Math.PI * 0.5, 0x4b2f73],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      yaw,
      tint,
    });
  }

  // 7. True 2-Story Walkable Interior: 1F Scriptorium Copying Desks + L-Staircase + 2F Ring Bookshelf Gallery
  // Story 1: 4 sloped dark-oak scribe copying desks with open parchment scrolls & crystal desk lamps
  for (const [dx, dz] of [
    [MID_X - 24, MID_Z - 22],
    [MID_X + 24, MID_Z - 22],
    [MID_X - 24, MID_Z + 14],
    [MID_X + 24, MID_Z + 14],
  ]) {
    g.box(dx - 10, FLOOR1_Y + 1, dz - 6, dx + 10, FLOOR1_Y + 10, dz + 6, PALETTE.oakDark);
    g.box(dx - 11, FLOOR1_Y + 11, dz - 7, dx + 11, FLOOR1_Y + 12, dz + 7, PALETTE.oakWarm);
    g.box(dx - 6, FLOOR1_Y + 13, dz - 4, dx + 4, FLOOR1_Y + 13, dz + 4, PALETTE.parchment);
    buildCrystalDeskLamp(g, dx + 7, FLOOR1_Y + 13, dz - 3);
  }
  // 1F North wall scroll & tome archive shelves
  g.box(MID_X - 30, FLOOR1_Y + 1, C + 6, MID_X + 30, FLOOR1_Y + 34, C + 12, PALETTE.oakDark);
  for (const sy of [FLOOR1_Y + 8, FLOOR1_Y + 16, FLOOR1_Y + 24, FLOOR1_Y + 32]) {
    g.box(MID_X - 29, sy, C + 7, MID_X + 29, sy + 1, C + 12, PALETTE.oakWarm);
    g.box(MID_X - 26, sy + 2, C + 8, MID_X - 8, sy + 6, C + 12, PALETTE.bookCrimson);
    g.box(MID_X - 4, sy + 2, C + 8, MID_X + 10, sy + 6, C + 12, PALETTE.geodeSapphire);
    g.box(MID_X + 14, sy + 2, C + 8, MID_X + 26, sy + 6, C + 12, PALETTE.bookEmerald);
  }

  // Story 2: Ring Bookshelf Archive Gallery Mezzanine wrapping all 4 perimeter walls around central atrium well
  g.box(A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, C + 30, PALETTE.oakDark);
  g.box(A + 5, FLOOR2_Y - 2, D_WALL - 30, B - 5, FLOOR2_Y, D_WALL - 5, PALETTE.oakDark);
  g.box(A + 5, FLOOR2_Y - 2, C + 30, A + 30, FLOOR2_Y, D_WALL - 30, PALETTE.oakDark);
  g.box(B - 30, FLOOR2_Y - 2, C + 30, B - 5, FLOOR2_Y, D_WALL - 30, PALETTE.oakDark);
  // Atrium gallery safety railings
  g.box(A + 29, FLOOR2_Y + 1, C + 29, B - 29, FLOOR2_Y + 11, C + 30, PALETTE.stoneTrim);
  g.box(A + 29, FLOOR2_Y + 1, D_WALL - 30, B - 29, FLOOR2_Y + 11, D_WALL - 29, PALETTE.stoneTrim);
  g.box(A + 29, FLOOR2_Y + 1, C + 30, A + 30, FLOOR2_Y + 11, D_WALL - 30, PALETTE.stoneTrim);
  g.box(B - 30, FLOOR2_Y + 1, C + 30, B - 29, FLOOR2_Y + 11, D_WALL - 30, PALETTE.stoneTrim);

  // 2F North ring floor-to-ceiling archive bookshelves (kept at z=34..39, clear of Flight 1B at z=41..56)
  g.box(MID_X - 28, FLOOR2_Y + 1, C + 6, MID_X + 28, PLATE - 6, C + 11, PALETTE.oakDark);
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 18, FLOOR2_Y + 28, FLOOR2_Y + 38]) {
    g.box(MID_X - 27, sy, C + 7, MID_X + 27, sy + 1, C + 11, PALETTE.oakWarm);
    g.box(MID_X - 24, sy + 2, C + 8, MID_X - 4, sy + 6, C + 11, PALETTE.geodeAmethyst);
    g.box(MID_X + 2, sy + 2, C + 8, MID_X + 24, sy + 6, C + 11, PALETTE.bookCrimson);
  }
  // 2F Star-Chart Reading Table on the South gallery alcove
  g.box(MID_X - 18, FLOOR2_Y + 1, D_WALL - 24, MID_X + 18, FLOOR2_Y + 10, D_WALL - 10, PALETTE.oakMid);
  g.box(MID_X - 19, FLOOR2_Y + 11, D_WALL - 25, MID_X + 19, FLOOR2_Y + 12, D_WALL - 9, PALETTE.oakWarm);
  g.box(MID_X - 12, FLOOR2_Y + 13, D_WALL - 22, MID_X + 12, FLOOR2_Y + 13, D_WALL - 12, PALETTE.parchment);
  g.box(MID_X - 4, FLOOR2_Y + 14, D_WALL - 19, MID_X + 4, FLOOR2_Y + 14, D_WALL - 15, PALETTE.bronzeBright, 'metal');

  // Continuous even-aligned L-shaped stone staircase (rise=2, run=4, width=16) connecting FLOOR1_Y=14 -> FLOOR2_Y=68.
  // Clear stairwell hatch through 2F mezzanine slab with >= 48 voxels headroom up to PLATE - 2 (116).
  g.clearBox(34, FLOOR2_Y - 2, 56, 49, PLATE - 2, 123);
  g.clearBox(34, FLOOR2_Y - 2, 38, 51, PLATE - 2, 55);
  g.clearBox(52, FLOOR2_Y - 2, 41, 91, PLATE - 2, 56);

  // Flight 1A (West wing, ascending North -Z): x = 34..49 (w=16), z = 123 down to 56 (17 steps, yTop = 16..48).
  for (let s = 0; s < 17; s++) {
    const syTop = FLOOR1_Y + 2 * (s + 1);
    const zMax = 123 - s * 4;
    const zMin = zMax - 3;
    g.box(34, FLOOR1_Y + 1, zMin, 49, syTop - 1, zMax, PALETTE.stoneMid);
    g.box(34, syTop, zMin, 49, syTop, zMax, PALETTE.stoneLight);
    g.clearBox(34, syTop + 1, zMin, 49, PLATE - 2, zMax);
  }

  // NW Mid-Landing at midY = 48: x = 34..51 (18v), z = 38..55 (18v), full 16v shared overlap with both flights.
  const midY = 48;
  g.box(34, FLOOR1_Y + 1, 38, 51, midY - 1, 55, PALETTE.stoneMid);
  g.box(34, midY, 38, 51, midY, 55, PALETTE.stoneTrim);
  g.clearBox(34, midY + 1, 38, 51, PLATE - 2, 55);

  // Flight 1B (North-West gallery, ascending East +X): z = 41..56 (w=16), x = 52..91 (10 steps, yTop = 50..68).
  for (let s = 0; s < 10; s++) {
    const syTop = midY + 2 * (s + 1);
    const xMin = 52 + s * 4;
    const xMax = xMin + 3;
    g.box(xMin, FLOOR1_Y + 1, 41, xMax, syTop - 1, 56, PALETTE.stoneMid);
    g.box(xMin, syTop, 41, xMax, syTop, 56, PALETTE.stoneLight);
    g.clearBox(xMin, syTop + 1, 41, xMax, PLATE - 2, 56);
  }

  // 8. Grand Suspended Bronze Atrium Chandelier (anchored to cupola roof) & Exterior Portal Crystal Lanterns
  buildAtriumChandelier(g, MID_X, PLATE - 6, MID_Z, CUPOLA_TOP + 1);
  buildCrystalDeskLamp(g, MID_X - 18, FLOOR1_Y + 10, D_WALL + 4);
  buildCrystalDeskLamp(g, MID_X + 18, FLOOR1_Y + 10, D_WALL + 4);

  // Remove any residual floating voxels before measuring center & finalizing.
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.yaw || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        rotation: [0, b.yaw || 0, 0],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.048,
        phase: idx * 0.49,
      }));

  const shellSpec = Object.freeze({
    id: resolvedId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dressed_stone_geode_scriptorium_plinth_and_crystal_bastions',
  });

  const handle = finish(resolvedId, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = [];

  return shiftHandleY(handle, MIN_Y);
}

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,12.125,10.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.9,"hz":4.05,"floorY":0,"ceiling":10.3063}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0172,"y":0,"z":-0.0047},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0172,"y":0,"z":-0.7547},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0172,"y":0,"z":-0.0047},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0172,"y":0,"z":1.2028},"yaw":3.1416},"contactLocal":{"position":{"x":1.0172,"y":0,"z":0.4528},"yaw":3.1416},"exitLocal":{"position":{"x":1.0172,"y":0,"z":1.2028},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.7266,"y":0.85,"z":-0.0547},"yaw":3.1416},"contactLocal":{"position":{"x":0.7266,"y":0.85,"z":-0.7547},"yaw":3.1416},"exitLocal":{"position":{"x":0.7266,"y":0.85,"z":-0.0547},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.6813},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.8313},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.6813},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0172,0,-0.7547],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0172,0,0.4528]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.7266,0.85,-0.7547]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.8313]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
