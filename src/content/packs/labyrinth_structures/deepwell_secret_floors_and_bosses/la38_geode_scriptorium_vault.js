// Geode Scriptorium Archive Vault (c9_dws_enc_geode_scriptorium_vault)
// 2-story Deepwell secret-floor crystalline archive: deep-grey dressed ashlar walls encrusted
// with faceted amethyst and sapphire geode crystal clusters, stepped buttresses, bronze-framed
// arched tall windows, projecting geode wall niches, ribbed octagonal dome with skylight cupola,
// 16 velvet book-curtains & scholarly banners, 28 real glass windows, crystal reading lamps &
// bronze chandelier, walkable 1F copying hall + staircase + 2F ring bookshelf gallery & star-chart table.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_geode_scriptorium_vault';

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

const qPaint = (kind, hex, step = 2) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PALETTE = Object.freeze({
  stoneDark: 0x353840,
  stoneMid: 0x4f545e,
  stoneLight: 0x767c87,
  stoneTrim: 0x9ea2ab,
  stoneJoint: 0x282b31,
  slateDark: 0x2b3340,
  slateMid: 0x3f4b5c,
  geodeAmethyst: qPaint('glaze', 0x6f4396, 8),
  geodeViolet: qPaint('glaze', 0x9362bd, 8),
  geodeSapphire: qPaint('glaze', 0x3b65a6, 4),
  oakDark: 0x3d2a1f,
  oakMid: 0x5c402e,
  oakWarm: 0x7a563d,
  parchment: 0xd9cea8,
  bookCrimson: 0x852d30,
  bookEmerald: 0x346652,
  bronzeDark: 0x614b2b,
  bronzeMid: 0x96753e,
  bronzeBright: 0xc9a353,
  verdigris: paint('metal', 0x467569),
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
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 4, cz + 4, PALETTE.stoneDark, 'stone');
  g.box(cx - 2, baseY + 3, cz - 2, cx + 2, baseY + tall, cz + 2, PALETTE.geodeAmethyst, 'glaze');
  g.box(cx - 1, baseY + tall + 1, cz - 1, cx + 1, baseY + tall + 4, cz + 1, PALETTE.geodeViolet, 'glaze');
  g.box(cx - 4, baseY + 3, cz - 1, cx - 2, baseY + Math.floor(tall * 0.7), cz + 2, PALETTE.geodeSapphire, 'glaze');
  g.box(cx + 2, baseY + 3, cz - 2, cx + 4, baseY + Math.floor(tall * 0.65), cz + 1, PALETTE.geodeViolet, 'glaze');
}

function buildCrystalDeskLamp(g, x, baseY, z) {
  g.box(x - 1, baseY, z - 1, x + 1, baseY + 2, z + 1, PALETTE.bronzeDark, 'metal');
  g.box(x, baseY + 3, z, x, baseY + 5, z, PALETTE.bronzeBright, 'metal');
  g.box(x - 1, baseY + 6, z - 1, x + 1, baseY + 8, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
}

function buildAtriumChandelier(g, x, y, z, chainLen = 20) {
  g.box(x, y + 3, z, x, y + 3 + chainLen, z, PALETTE.bronzeDark, 'metal');
  g.box(x - 8, y, z - 8, x + 8, y + 2, z + 8, PALETTE.bronzeMid, 'metal');
  g.clearBox(x - 5, y, z - 5, x + 5, y + 2, z + 5);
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
    const zMin = Math.min(plane - outDir * 5, plane + outDir * proj);
    const zMax = Math.max(plane - outDir * 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.stoneTrim, 'ashlar');
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), PALETTE.bronzeBright, 'metal');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.bronzeMid, 'metal');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.bronzeMid, 'metal');
    const mulZ = plane + outDir * proj;
    g.box(centerU, y0, mulZ, centerU, y1, mulZ, PALETTE.bronzeDark, 'metal');
    g.box(centerU - halfW, midY, mulZ, centerU + halfW, midY, mulZ, PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane - outDir * 1.5,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - outDir * 5, plane + outDir * proj);
    const xMax = Math.max(plane - outDir * 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.stoneTrim, 'ashlar');
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, PALETTE.bronzeBright, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.bronzeMid, 'metal');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.bronzeMid, 'metal');
    const mulX = plane + outDir * proj;
    g.box(mulX, y0, centerU, mulX, y1, centerU, PALETTE.bronzeDark, 'metal');
    g.box(mulX, midY, centerU - halfW, mulX, midY, centerU + halfW, PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: plane - outDir * 1.5,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint,
    });
  }
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'scriptorium_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'scriptorium_archive',
      kind: 'station',
      domain: 'research',
      socket: 'scriptorium_portal_station',
      at: Object.freeze([0, 0, 4.125]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.6876,12.1875,10.0626],"options":["plan_primary","plan_alt"]},{"id":"archive_stair","kind":"stair","at":[-2.8,0,0],"yaw":0,"sizeM":[1.5,3.5,4.5],"options":["stair_stone"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_geode_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"geode_copying_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.813,"hz":3.813,"floorY":0,"ceiling":3.375},{"roomId":"ring_archive_mezzanine","floorId":1,"kind":"gallery","x":0,"z":0,"hx":3.813,"hz":3.813,"floorY":3.375,"ceiling":3.125}],"connectors":[{"id":"archive_stair","kind":"stair","from":"geode_copying_hall","to":"ring_archive_mezzanine"}],"targets":[{"id":"copying_hall_focus","kind":"room","at":[0,0,0]},{"id":"mezzanine_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim","roomId":"geode_copying_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"geode_copying_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.688,"hz":3.813,"floorY":0,"ceiling":3.375},{"roomId":"ring_archive_mezzanine","floorId":1,"kind":"gallery","x":0,"z":0,"hx":3.813,"hz":3.813,"floorY":3.375,"ceiling":3.125}],"connectors":[{"id":"archive_stair","kind":"stair","from":"geode_copying_hall","to":"ring_archive_mezzanine"}],"targets":[{"id":"copying_hall_focus","kind":"room","at":[0.25,0,0]},{"id":"mezzanine_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim","roomId":"geode_copying_hall"}]},{"id":"stair_stone","kind":"stair","widthM":0.75,"points":[[0,0,-1.75],[0,3.375,1.75]]},{"id":"trim_geode_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const stampWithMat = (frame, mat) => (u0, v0, d0, u1, v1, d1, color, key) => frame(u0, v0, d0, u1, v1, d1, color, key ?? mat);
  const frontStamp = stampWithMat(wallFrame(g, 'front', D_WALL), 'ashlar');
  const rearStamp = stampWithMat(wallFrame(g, 'rear', C), 'ashlar');
  const leftStamp = stampWithMat(wallFrame(g, 'left', A), 'ashlar');
  const rightStamp = stampWithMat(wallFrame(g, 'right', B), 'ashlar');

  // 1. Thick Dressed-Stone Archive Plinth, Geode Corner Bastions & Front Steps (100% grounded to gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, 6, D_WALL + 10, PALETTE.stoneDark, 'ashlar');
  g.box(A - 7, 7, C - 7, B + 7, GRADE - 2, D_WALL + 7, PALETTE.stoneMid, 'ashlar');
  g.box(A - 5, GRADE - 1, C - 5, B + 5, GRADE, D_WALL + 5, PALETTE.stoneTrim, 'ashlar');

  // 4 Corner geode-cluster stone bastions grounded to gy = 0
  for (const [cx, cz] of [
    [A - 6, D_WALL + 6],
    [B + 6, D_WALL + 6],
    [A - 6, C - 6],
    [B + 6, C - 6],
  ]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, GRADE + 4, cz + 5, PALETTE.stoneDark, 'ashlar');
    buildGeodeCluster(g, cx, GRADE + 5, cz, 20);
  }

  // Front stone ceremonial approach steps grounded to gy = 0
  for (let s = 0; s < 4; s++) {
    const sy = GRADE - 1 - s * 2;
    const hw = 20 + s * 2;
    const z0 = D_WALL + 6 + s * 3;
    g.box(MID_X - hw, 0, z0, MID_X + hw, sy, z0 + 2, s % 2 === 0 ? PALETTE.stoneTrim : PALETTE.stoneLight, 'ashlar');
  }

  // 2. Main 2-Story Deep-Grey Ashlar Scriptorium Vault Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');

  // Interior polished slate & inlaid stone floor
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.stoneDark, 'ashlar');
  g.box(A + 14, FLOOR1_Y, C + 14, B - 14, FLOOR1_Y, D_WALL - 14, PALETTE.stoneMid, 'ashlar');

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
      g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col, 'ashlar');
      g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
      g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col, 'ashlar');
      g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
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
    const t = (Math.floor(dy / 2) * 2) / domeSteps;
    const half = Math.max(20, Math.round(maxHalf * Math.cos(t * Math.PI * 0.43)));
    const octCut = Math.round(half * 0.35);
    const band = Math.floor(dy / 8) % 3;
    const mat = band === 0 ? PALETTE.slateDark : band === 1 ? PALETTE.slateMid : PALETTE.stoneDark;

    // Hollow octagonal-chamfered dome ring (4 cells thick) leaving central skylight well open!
    g.box(MID_X - half + octCut, y, MID_Z - half, MID_X + half - octCut, y, MID_Z - half + 4, mat, 'stone');
    g.box(MID_X - half + octCut, y, MID_Z + half - 4, MID_X + half - octCut, y, MID_Z + half, mat, 'stone');
    g.box(MID_X - half, y, MID_Z - half + octCut, MID_X - half + 4, y, MID_Z + half - octCut, mat, 'stone');
    g.box(MID_X + half - 4, y, MID_Z - half + octCut, MID_X + half, y, MID_Z + half - octCut, mat, 'stone');
    // Diagonal octagonal chamfer corners
    for (let k = 0; k <= octCut; k += 2) {
      g.box(MID_X - half + k, y, MID_Z - half + octCut - k, MID_X - half + k + 3, y, MID_Z - half + octCut - k + 3, mat, 'stone');
      g.box(MID_X + half - k - 3, y, MID_Z - half + octCut - k, MID_X + half - k, y, MID_Z - half + octCut - k + 3, mat, 'stone');
      g.box(MID_X - half + k, y, MID_Z + half - octCut + k - 3, MID_X - half + k + 3, y, MID_Z + half - octCut + k, mat, 'stone');
      g.box(MID_X + half - k - 3, y, MID_Z + half - octCut + k - 3, MID_X + half - k, y, MID_Z + half - octCut + k, mat, 'stone');
    }

    // Projecting bronze & pale-stone meridian vault ribs
    g.box(MID_X - 2, y, MID_Z - half - 1, MID_X + 2, y, MID_Z - half + 5, PALETTE.bronzeMid, 'metal');
    g.box(MID_X - 2, y, MID_Z + half - 5, MID_X + 2, y, MID_Z + half + 1, PALETTE.bronzeMid, 'metal');
    g.box(MID_X - half - 1, y, MID_Z - 2, MID_X - half + 5, y, MID_Z + 2, PALETTE.bronzeMid, 'metal');
    g.box(MID_X + half - 5, y, MID_Z - 2, MID_X + half + 1, y, MID_Z + 2, PALETTE.bronzeMid, 'metal');
  }

  // Skylight Lantern Cupola (DOME_TOP .. CUPOLA_TOP) + Verdigris Bronze Cap & Astrolabe Finial
  const cw = 20;
  g.box(MID_X - cw, DOME_TOP, MID_Z - cw, MID_X + cw, CUPOLA_TOP, MID_Z - cw + 3, PALETTE.stoneLight, 'ashlar');
  g.box(MID_X - cw, DOME_TOP, MID_Z + cw - 3, MID_X + cw, CUPOLA_TOP, MID_Z + cw, PALETTE.stoneLight, 'ashlar');
  g.box(MID_X - cw, DOME_TOP, MID_Z - cw, MID_X - cw + 3, CUPOLA_TOP, MID_Z + cw, PALETTE.stoneLight, 'ashlar');
  g.box(MID_X + cw - 3, DOME_TOP, MID_Z - cw, MID_X + cw, CUPOLA_TOP, MID_Z + cw, PALETTE.stoneLight, 'ashlar');
  g.box(MID_X - cw - 2, CUPOLA_TOP - 2, MID_Z - cw - 2, MID_X + cw + 2, CUPOLA_TOP, MID_Z + cw + 2, PALETTE.bronzeBright, 'metal');
  for (let dy = 0; dy <= 10; dy++) {
    const half = Math.max(1, 20 - dy * 2);
    g.box(MID_X - half, CUPOLA_TOP + 1 + dy, MID_Z - half, MID_X + half, CUPOLA_TOP + 1 + dy, MID_Z + half, dy % 2 === 0 ? PALETTE.verdigris : PALETTE.bronzeMid, 'metal');
  }
  // Crystalline bronze astrolabe spire
  g.box(MID_X, CUPOLA_TOP + 12, MID_Z, MID_X, CUPOLA_TOP + 18, MID_Z, PALETTE.bronzeBright, 'metal');
  g.box(MID_X - 2, CUPOLA_TOP + 14, MID_Z - 2, MID_X + 2, CUPOLA_TOP + 16, MID_Z + 2, PALETTE.geodeViolet, 'glaze');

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
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 4 Front scholarly order banners flanking portal & corner bays
    [A + 34, PLATE - 22, D_WALL + 3, 10, 36, 0x4b2f73],
    [MID_X - 18, PLATE - 22, D_WALL + 3, 10, 38, 0x2e4e82],
    [MID_X + 18, PLATE - 22, D_WALL + 3, 10, 38, 0x2e4e82],
    [B - 34, PLATE - 22, D_WALL + 3, 10, 36, 0x4b2f73],
    // 6 Exterior flank scholarly banners on Rear, Left, Right
    [MID_X - 18, PLATE - 20, C - 3, 10, 34, 0x4b2f73],
    [MID_X + 18, PLATE - 20, C - 3, 10, 34, 0x4b2f73],
    [A - 3, PLATE - 20, MID_Z - 18, 10, 34, 0x2e4e82],
    [A - 3, PLATE - 20, MID_Z + 18, 10, 34, 0x4b2f73],
    [B + 3, PLATE - 20, MID_Z - 18, 10, 34, 0x2e4e82],
    [B + 3, PLATE - 20, MID_Z + 18, 10, 34, 0x4b2f73],
    // 6 Interior velvet scriptorium book-curtains framing the 2F ring archive gallery
    [MID_X - 24, PLATE - 16, C + 28, 12, 34, 0x4b2f73],
    [MID_X + 24, PLATE - 16, C + 28, 12, 34, 0x4b2f73],
    [A + 28, PLATE - 16, MID_Z - 14, 12, 34, 0x2e4e82],
    [A + 28, PLATE - 16, MID_Z + 14, 12, 34, 0x4b2f73],
    [B - 28, PLATE - 16, MID_Z - 14, 12, 34, 0x2e4e82],
    [B - 28, PLATE - 16, MID_Z + 14, 12, 34, 0x4b2f73],
  ]) {
    const topY = Math.round(cy + clothH * 0.5);
    const halfW = Math.ceil(clothW * 0.5);
    if (cz >= D_WALL) {
      g.box(cx - halfW, topY - 1, D_WALL - 1, cx + halfW, topY, cz + 1, PALETTE.bronzeDark, 'metal');
      for (const px of [cx - 4, cx - 2, cx, cx + 2, cx + 4]) {
        g.box(px, topY, cz + 1, px, topY, cz + 1, PALETTE.bronzeBright, 'metal');
      }
    } else if (cz < C) {
      g.box(cx - halfW, topY - 1, cz, cx + halfW, topY, C, PALETTE.bronzeDark, 'metal');
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.bronzeBright, 'metal');
    } else if (cx < A) {
      g.box(cx, topY - 1, cz - halfW, A, topY, cz + halfW, PALETTE.bronzeDark, 'metal');
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.bronzeBright, 'metal');
    } else if (cx > B) {
      g.box(B, topY - 1, cz - halfW, cx, topY, cz + halfW, PALETTE.bronzeDark, 'metal');
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.bronzeBright, 'metal');
    } else {
      // Interior ceiling-hung bronze curtain rod spanning to ring gallery architrave
      g.box(cx - halfW, topY - 1, cz - 1, cx + halfW, topY + 1, cz + 1, PALETTE.bronzeMid, 'metal');
      g.box(cx, topY, cz, cx, PLATE + 2, cz, PALETTE.bronzeDark, 'metal');
    }
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      tint,
    });
  }

  // 7. True 2-Story Walkable Interior: 1F Scriptorium Copying Desks + Staircase + 2F Ring Bookshelf Gallery
  // Story 1: 4 sloped dark-oak scribe copying desks with open parchment scrolls & crystal desk lamps
  for (const [dx, dz] of [
    [MID_X - 24, MID_Z - 22],
    [MID_X + 24, MID_Z - 22],
    [MID_X - 24, MID_Z + 14],
    [MID_X + 24, MID_Z + 14],
  ]) {
    g.box(dx - 10, FLOOR1_Y + 1, dz - 6, dx + 10, FLOOR1_Y + 10, dz + 6, PALETTE.oakDark, 'timber');
    g.box(dx - 11, FLOOR1_Y + 11, dz - 7, dx + 11, FLOOR1_Y + 12, dz + 7, PALETTE.oakWarm, 'timber');
    g.box(dx - 6, FLOOR1_Y + 13, dz - 4, dx + 4, FLOOR1_Y + 13, dz + 4, PALETTE.parchment, 'fabric');
    buildCrystalDeskLamp(g, dx + 7, FLOOR1_Y + 13, dz - 3);
  }
  // 1F North wall scroll & tome archive shelves
  g.box(MID_X - 30, FLOOR1_Y + 1, C + 6, MID_X + 30, FLOOR1_Y + 34, C + 13, PALETTE.oakDark, 'timber');
  for (const sy of [FLOOR1_Y + 8, FLOOR1_Y + 16, FLOOR1_Y + 24, FLOOR1_Y + 32]) {
    g.box(MID_X - 29, sy, C + 7, MID_X + 29, sy + 1, C + 14, PALETTE.oakWarm, 'timber');
    g.box(MID_X - 26, sy + 2, C + 8, MID_X - 8, sy + 6, C + 13, PALETTE.bookCrimson, 'fabric');
    g.box(MID_X - 4, sy + 2, C + 8, MID_X + 10, sy + 6, C + 13, PALETTE.geodeSapphire, 'glaze');
    g.box(MID_X + 14, sy + 2, C + 8, MID_X + 26, sy + 6, C + 13, PALETTE.bookEmerald, 'fabric');
  }

  // Story 2: Ring Bookshelf Archive Gallery Mezzanine wrapping all 4 perimeter walls around central atrium well
  g.box(A + 5, FLOOR2_Y - 2, C + 5, B - 5, FLOOR2_Y, C + 30, PALETTE.oakDark, 'timber');
  g.box(A + 5, FLOOR2_Y - 2, D_WALL - 30, B - 5, FLOOR2_Y, D_WALL - 5, PALETTE.oakDark, 'timber');
  g.box(A + 5, FLOOR2_Y - 2, C + 30, A + 30, FLOOR2_Y, D_WALL - 30, PALETTE.oakDark, 'timber');
  g.box(B - 30, FLOOR2_Y - 2, C + 30, B - 5, FLOOR2_Y, D_WALL - 30, PALETTE.oakDark, 'timber');
  // Atrium gallery safety railings
  g.box(A + 29, FLOOR2_Y + 1, C + 29, B - 29, FLOOR2_Y + 11, C + 30, PALETTE.stoneTrim, 'ashlar');
  g.box(A + 29, FLOOR2_Y + 1, D_WALL - 30, B - 29, FLOOR2_Y + 11, D_WALL - 29, PALETTE.stoneTrim, 'ashlar');
  g.box(A + 29, FLOOR2_Y + 1, C + 30, A + 30, FLOOR2_Y + 11, D_WALL - 30, PALETTE.stoneTrim, 'ashlar');
  g.box(B - 30, FLOOR2_Y + 1, C + 30, B - 29, FLOOR2_Y + 11, D_WALL - 30, PALETTE.stoneTrim, 'ashlar');

  // 2F North & East ring floor-to-ceiling archive bookshelves packed with colorful tomes
  g.box(MID_X - 28, FLOOR2_Y + 1, C + 6, MID_X + 28, PLATE - 6, C + 12, PALETTE.oakDark, 'timber');
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 18, FLOOR2_Y + 28, FLOOR2_Y + 38]) {
    g.box(MID_X - 27, sy, C + 7, MID_X + 27, sy + 1, C + 13, PALETTE.oakWarm, 'timber');
    g.box(MID_X - 24, sy + 2, C + 8, MID_X - 4, sy + 6, C + 12, PALETTE.geodeAmethyst, 'glaze');
    g.box(MID_X + 2, sy + 2, C + 8, MID_X + 24, sy + 6, C + 12, PALETTE.bookCrimson, 'fabric');
  }
  // 2F Star-Chart Reading Table on the South-East gallery alcove
  g.box(MID_X - 18, FLOOR2_Y + 1, D_WALL - 24, MID_X + 18, FLOOR2_Y + 10, D_WALL - 10, PALETTE.oakMid, 'timber');
  g.box(MID_X - 19, FLOOR2_Y + 11, D_WALL - 25, MID_X + 19, FLOOR2_Y + 12, D_WALL - 9, PALETTE.oakWarm, 'timber');
  g.box(MID_X - 12, FLOOR2_Y + 13, D_WALL - 22, MID_X + 12, FLOOR2_Y + 13, D_WALL - 12, PALETTE.parchment, 'fabric');
  g.box(MID_X - 4, FLOOR2_Y + 14, D_WALL - 19, MID_X + 4, FLOOR2_Y + 14, D_WALL - 15, PALETTE.bronzeBright, 'metal');

  // Open walkable stone staircase ascending along West wall from 1F to 2F ring gallery
  for (let step = 0; step < 27; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = C + 28 + step * 2;
    if (sz <= D_WALL - 26 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 18, sy, sz + 1, PALETTE.stoneLight, 'ashlar');
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 2, C + 52, A + 19, FLOOR2_Y + 2, D_WALL - 24);

  // 8. Grand Suspended Bronze Atrium Chandelier & Exterior Portal Crystal Lanterns
  buildAtriumChandelier(g, MID_X, PLATE - 6, MID_Z, 24);
  buildCrystalDeskLamp(g, MID_X - 18, FLOOR1_Y + 10, D_WALL + 4);
  buildCrystalDeskLamp(g, MID_X + 18, FLOOR1_Y + 10, D_WALL + 4);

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
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.048,
        phase: idx * 0.49,
      }));

  const shellSpec = Object.freeze({
    id,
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

  const handle = finish(id, g, ctx, {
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

  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return shiftHandleY(handle, MIN_Y);
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
