// Centennial Throne Altar Dais Hall (c8_dwb_mech_centennial_throne_dais)
// 1-story monumental ancient imperial boss-arena baldachin sanctuary: 3-tier ceremonial stone
// plinth & grand processional stairs with bronze guardian plinths, 4-face fluted megalithic
// colonnade & ribbed stone baldachin dome with star-crown lantern, 3-step central dais bearing
// an obsidian-and-bronze high-back throne & giant star-crown relief stone screen, 16 crimson-gold
// canopy draperies/standards, 24 arched clerestory glass windows, and bronze eternal pillar lamps.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_dwb_mech_centennial_throne_dais';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 192;
const DIM_Y = 200;
const DIM_Z = 204;

const A = 26;
const B = 166;
const C = 24;
const D_WALL = 164;
const MID_X = Math.floor((A + B) * 0.5); // 96
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 94

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 58; // +2.75m temple frieze & clerestory sill
const PLATE = 104; // +5.625m colonnade entablature cornice
const DRUM_TOP = 118; // +6.5m dome drum top
const DOME_TOP = 160; // +9.125m ribbed baldachin dome crown
const LANTERN_TOP = 184; // +10.625m imperial crown lantern roof

const PALETTE = Object.freeze({
  obsidianDark: 0x26282e,
  obsidianMid: 0x383b44,
  stoneDark: 0x474c52,
  stoneMid: 0x676d73,
  stoneLight: 0x8e9296,
  marbleCream: 0xb5afa0,
  stoneJoint: 0x35393f,
  slateDark: 0x343d48,
  slateMid: 0x485463,
  crimsonRoyal: 0x8a2826,
  bronzeDark: 0x5c4729,
  bronzeMid: 0x8f6f3b,
  bronzeBright: 0xc79f4e,
  verdigris: 0x49786b,
  lanternGlow: 0xffd885,
});

// Per-voxel 0.0625m surface craft shaders (semantic materials aligned to semantic_material_table.json)
const SURF = Object.freeze({
  obsidianDark: paint('ashlar', PALETTE.obsidianDark), // semantic: stone
  obsidianMid: paint('ashlar', PALETTE.obsidianMid), // semantic: stone
  stoneDark: paint('ashlar', PALETTE.stoneDark), // semantic: ashlar
  stoneMid: paint('ashlar', PALETTE.stoneMid), // semantic: ashlar
  stoneLight: paint('ashlar', PALETTE.stoneLight), // semantic: ashlar
  marbleCream: paint('ashlar', PALETTE.marbleCream), // semantic: ashlar
  stoneJoint: paint('ashlar', PALETTE.stoneJoint), // semantic: stone
  slateDark: paint('tile', PALETTE.slateDark), // semantic: tile
  slateMid: paint('tile', PALETTE.slateMid), // semantic: tile
  crimsonRoyal: paint('silk', PALETTE.crimsonRoyal), // semantic: fabric
  bronzeDark: paint('metal', PALETTE.bronzeDark), // semantic: brass
  bronzeMid: paint('metal', PALETTE.bronzeMid), // semantic: brass
  bronzeBright: paint('metal', PALETTE.bronzeBright), // semantic: brass
  verdigris: paint('metal', PALETTE.verdigris), // semantic: brass
  lanternGlow: PALETTE.lanternGlow, // semantic: emissive_rune
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'centennial_throne_dais',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1_Y) * VS).toFixed(3)]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(32 * VS).toFixed(3),
    heightMeters: +(48 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'centennial_throne_sanctuary',
      name: 'Centennial Throne Baldachin Sanctuary',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 6 - MID_X) * VS).toFixed(3),
        maxX: +((B - 6 - MID_X) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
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

function buildEternalPillarLamp(g, x, baseY, z, shaftH = 22) {
  g.box(x - 2, baseY, z - 2, x + 2, baseY + 3, z + 2, SURF.marbleCream, 'ashlar');
  g.box(x - 1, baseY + 4, z - 1, x + 1, baseY + shaftH, z + 1, SURF.bronzeDark, 'brass');
  g.box(x - 2, baseY + shaftH + 1, z - 2, x + 2, baseY + shaftH + 2, z + 2, SURF.bronzeBright, 'brass');
  g.box(x - 1, baseY + shaftH + 3, z - 1, x + 1, baseY + shaftH + 7, z + 1, SURF.lanternGlow, 'emissive_rune');
  g.box(x - 2, baseY + shaftH + 8, z - 2, x + 2, baseY + shaftH + 9, z + 2, SURF.bronzeMid, 'brass');
}

function buildDryCeremonialBrazier(g, x, baseY, z) {
  // Dry empty bronze ceremonial brazier bowl (zero static fire or smoke!)
  g.box(x - 3, baseY, z - 3, x + 3, baseY + 4, z + 3, SURF.obsidianMid, 'stone');
  g.box(x - 2, baseY + 5, z - 2, x + 2, baseY + 9, z + 2, SURF.bronzeDark, 'brass');
  g.box(x - 4, baseY + 10, z - 4, x + 4, baseY + 13, z + 4, SURF.bronzeMid, 'brass');
  g.clearBox(x - 2, baseY + 11, z - 2, x + 2, baseY + 14, z + 2);
}

function buildClerestoryWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), SURF.marbleCream, 'ashlar');
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), SURF.bronzeBright, 'brass');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, SURF.bronzeMid, 'brass');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, SURF.bronzeMid, 'brass');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), SURF.bronzeDark, 'brass');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), SURF.bronzeDark, 'brass');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd8e8ee,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, SURF.marbleCream, 'ashlar');
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, SURF.bronzeBright, 'brass');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, SURF.bronzeMid, 'brass');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, SURF.bronzeMid, 'brass');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, SURF.bronzeDark, 'brass');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, SURF.bronzeDark, 'brass');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xd8e8ee,
    });
  }
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'throne_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'throne_audience',
      kind: 'station',
      domain: 'throne_sanctuary',
      socket: 'throne_portal_station',
      at: Object.freeze([0, 0, 4.375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.3125,11.625,11.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_marble","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"centennial_throne_sanctuary","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":4,"floorY":0,"ceiling":5.625}],"connectors":[],"targets":[{"id":"throne_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"centennial_throne_sanctuary"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"centennial_throne_sanctuary","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":4,"floorY":0,"ceiling":5.625},{"roomId":"centennial_throne_sanctuary_alcove","floorId":0,"floorY":0,"ceiling":5.625,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":4}],"connectors":[{"id":"door_alt_centennial_throne_sanctuary_alcove","kind":"doorway","from":"centennial_throne_sanctuary","to":"centennial_throne_sanctuary_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"throne_focus","kind":"room","at":[-1.8225,0,0]},{"id":"centennial_throne_sanctuary_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"centennial_throne_sanctuary"}]},{"id":"trim_marble","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const _wf = (face, plane) => {
    const s = wallFrame(g, face, plane);
    return (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => s(u0, v0, d0, u1, v1, d1, color, key);
  };
  const frontStamp = _wf('front', D_WALL);
  const rearStamp = _wf('rear', C);
  const leftStamp = _wf('left', A);
  const rightStamp = _wf('right', B);

  // 1. 3-Tier Monumental Ceremonial Dressed-Stone Altar Plinth (100% grounded to gy = 0)
  g.box(A - 12, 0, C - 12, B + 12, 5, D_WALL + 12, SURF.obsidianDark, 'stone');
  g.box(A - 8, 6, C - 8, B + 8, 10, D_WALL + 8, SURF.stoneMid, 'ashlar');
  g.box(A - 5, 11, C - 5, B + 5, GRADE, D_WALL + 5, SURF.marbleCream, 'ashlar');

  // Grand Processional Front Stone Stairs & Bronze-Guardian Balustrade Cheek-Walls (gy = 0)
  for (let s = 0; s < 5; s++) {
    const sy = GRADE - 1 - s * 2;
    const hw = 24 + s * 2;
    const z0 = D_WALL + 6 + s * 4;
    g.box(MID_X - hw, 0, z0, MID_X + hw, sy, z0 + 3, s % 2 === 0 ? SURF.marbleCream : SURF.stoneLight, 'ashlar');
  }
  // Flanking stair cheek-walls & stylized cast-bronze guardian lion statues on plinths (gy = 0)
  for (const sx of [MID_X - 28, MID_X + 28]) {
    g.box(sx - 4, 0, D_WALL + 6, sx + 4, GRADE + 6, D_WALL + 24, SURF.stoneDark, 'ashlar');
    g.box(sx - 5, GRADE + 7, D_WALL + 5, sx + 5, GRADE + 8, D_WALL + 25, SURF.marbleCream, 'ashlar');
    // Cast-bronze guardian lion silhouette perched on the front stair pedestal
    g.box(sx - 3, GRADE + 9, D_WALL + 12, sx + 3, GRADE + 16, D_WALL + 21, SURF.bronzeMid, 'brass');
    g.box(sx - 2, GRADE + 17, D_WALL + 17, sx + 2, GRADE + 22, D_WALL + 22, SURF.bronzeBright, 'brass');
    buildDryCeremonialBrazier(g, sx, GRADE + 9, D_WALL + 8);
  }

  // 2. Main 1-Story Imperial Sanctuary Shell (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, SURF.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, SURF.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, SURF.stoneMid, 'ashlar');
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, SURF.stoneMid, 'ashlar');

  // Polished obsidian & marble ceremonial floor with crimson royal processional carpet
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, SURF.obsidianDark, 'stone');
  g.box(MID_X - 18, FLOOR1_Y, C + 12, MID_X + 18, FLOOR1_Y, D_WALL - 4, SURF.marbleCream, 'ashlar');
  g.box(MID_X - 12, FLOOR1_Y, C + 16, MID_X + 12, FLOOR1_Y, D_WALL - 4, SURF.crimsonRoyal, 'silk');

  // Projecting horizontal stone entablature & gilded bronze frieze bands on all 4 facades
  for (const [by, col, proj, isMetal] of [
    [FLOOR1_Y + 8, SURF.marbleCream, 3, false],
    [MID_Y - 2, SURF.marbleCream, 4, false],
    [MID_Y + 1, SURF.bronzeMid, 4, true],
    [PLATE - 5, SURF.marbleCream, 6, false],
    [PLATE - 2, SURF.bronzeBright, 6, true],
  ]) {
    if (isMetal) {
      g.box(A - proj, by, C - proj, B + proj, by + 1, C + 1, col, 'brass');
      g.box(A - proj, by, D_WALL - 1, B + proj, by + 1, D_WALL + proj, col, 'brass');
      g.box(A - proj, by, C - proj, A + 1, by + 1, D_WALL + proj, col, 'brass');
      g.box(B - 1, by, C - proj, B + proj, by + 1, D_WALL + proj, col, 'brass');
    } else {
      g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col, 'ashlar');
      g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
      g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col, 'ashlar');
      g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
    }
  }

  // 3. 4-Face Fluted Megalithic Colonnade Piers & Detached Exterior Columns (grounded to gy = 0)
  for (const px of [A + 4, A + 36, MID_X - 24, MID_X + 24, B - 36, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 3, stone: SURF.stoneDark, trim: SURF.marbleCream });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 3, stone: SURF.stoneDark, trim: SURF.marbleCream });
    // Detached fluted megalithic exterior columns standing on the ceremonial terrace
    g.box(px - 2, 0, C - 8, px + 2, GRADE + 6, C - 4, SURF.obsidianMid, 'stone');
    g.box(px - 2, GRADE + 7, C - 7, px + 2, PLATE - 7, C - 5, SURF.marbleCream, 'ashlar');
    g.box(px - 3, PLATE - 6, C - 8, px + 3, PLATE - 4, C - 4, SURF.bronzeMid, 'brass');
  }
  for (const pz of [C + 4, C + 36, MID_Z - 22, MID_Z + 22, D_WALL - 36, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 4, half: 3, stone: SURF.stoneDark, trim: SURF.marbleCream });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 4, half: 3, stone: SURF.stoneDark, trim: SURF.marbleCream });
    g.box(A - 8, 0, pz - 2, A - 4, GRADE + 6, pz + 2, SURF.obsidianMid, 'stone');
    g.box(A - 7, GRADE + 7, pz - 2, A - 5, PLATE - 7, pz + 2, SURF.marbleCream, 'ashlar');
    g.box(A - 8, PLATE - 6, pz - 3, A - 4, PLATE - 4, pz + 3, SURF.bronzeMid, 'brass');

    g.box(B + 4, 0, pz - 2, B + 8, GRADE + 6, pz + 2, SURF.obsidianMid, 'stone');
    g.box(B + 5, GRADE + 7, pz - 2, B + 7, PLATE - 7, pz + 2, SURF.marbleCream, 'ashlar');
    g.box(B + 4, PLATE - 6, pz - 3, B + 8, PLATE - 4, pz + 3, SURF.bronzeMid, 'brass');
  }

  // Front grand open walkable arch portal + Rear/Left/Right monumental recessed relief arches
  for (let dx = -16; dx <= 16; dx++) {
    const archH = 32 + Math.floor(Math.sqrt(Math.max(0, 256 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 7, MID_X + dx, FLOOR1_Y + archH, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 32,
    radius: 16,
    thickness: 4,
    depth: 4,
    stone: SURF.marbleCream,
    joint: SURF.stoneJoint,
    key: SURF.bronzeBright,
  });
  for (const [stamp, center] of [
    [rearStamp, MID_X],
    [leftStamp, MID_Z],
    [rightStamp, MID_Z],
  ]) {
    archRing(stamp, {
      center,
      spring: FLOOR1_Y + 30,
      radius: 14,
      thickness: 4,
      depth: 4,
      stone: SURF.marbleCream,
      joint: SURF.stoneJoint,
      key: SURF.bronzeBright,
    });
  }
  // Carve recessed exterior relief niches under Rear/Left/Right grand blind arches + bronze medallions
  g.clearBox(MID_X - 11, FLOOR1_Y + 10, C - 1, MID_X + 11, FLOOR1_Y + 38, C + 1);
  g.box(MID_X - 5, FLOOR1_Y + 18, C, MID_X + 5, FLOOR1_Y + 30, C + 1, SURF.bronzeMid, 'brass');
  g.clearBox(A - 1, FLOOR1_Y + 10, MID_Z - 11, A + 1, FLOOR1_Y + 38, MID_Z + 11);
  g.box(A, FLOOR1_Y + 18, MID_Z - 5, A + 1, FLOOR1_Y + 30, MID_Z + 5, SURF.bronzeMid, 'brass');
  g.clearBox(B - 1, FLOOR1_Y + 10, MID_Z - 11, B + 1, FLOOR1_Y + 38, MID_Z + 11);
  g.box(B - 1, FLOOR1_Y + 18, MID_Z - 5, B, FLOOR1_Y + 30, MID_Z + 5, SURF.bronzeMid, 'brass');

  // 4. Ribbed Stone Baldachin Dome & Imperial Star-Crown Lantern (PLATE .. LANTERN_TOP)
  // Attic cornice drum (PLATE .. DRUM_TOP)
  g.box(A - 4, PLATE, C - 4, B + 4, PLATE + 3, D_WALL + 4, SURF.stoneDark, 'ashlar');
  g.box(A + 4, PLATE + 4, C + 4, B - 4, DRUM_TOP, C + 9, SURF.stoneMid, 'ashlar');
  g.box(A + 4, PLATE + 4, D_WALL - 9, B - 4, DRUM_TOP, D_WALL - 4, SURF.stoneMid, 'ashlar');
  g.box(A + 4, PLATE + 4, C + 4, A + 9, DRUM_TOP, D_WALL - 4, SURF.stoneMid, 'ashlar');
  g.box(B - 9, PLATE + 4, C + 4, B - 4, DRUM_TOP, D_WALL - 4, SURF.stoneMid, 'ashlar');
  // Corner acroteria gilded bronze finials on the attic corners
  for (const [ax, az] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(ax - 3, PLATE + 4, az - 3, ax + 3, PLATE + 12, az + 3, SURF.marbleCream, 'ashlar');
    g.box(ax - 2, PLATE + 13, az - 2, ax + 2, PLATE + 19, az + 2, SURF.bronzeBright, 'brass');
  }

  // Ribbed stone baldachin dome curving cleanly from DRUM_TOP to DOME_TOP
  const domeSteps = DOME_TOP - DRUM_TOP; // 42
  const maxHalf = 64;
  for (let dy = 0; dy <= domeSteps; dy++) {
    const y = DRUM_TOP + dy;
    const t = dy / domeSteps;
    const half = Math.max(18, Math.round(maxHalf * Math.cos(t * Math.PI * 0.44)));
    const mat = dy % 3 === 0 ? SURF.slateDark : dy % 3 === 1 ? SURF.slateMid : SURF.stoneDark;
    const matKey = dy % 3 === 2 ? 'ashlar' : 'tile';
    g.box(MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z - half + 4, mat, matKey);
    g.box(MID_X - half, y, MID_Z + half - 4, MID_X + half, y, MID_Z + half, mat, matKey);
    g.box(MID_X - half, y, MID_Z - half, MID_X - half + 4, y, MID_Z + half, mat, matKey);
    g.box(MID_X + half - 4, y, MID_Z - half, MID_X + half, y, MID_Z + half, mat, matKey);

    // Bold projecting marble & bronze meridian dome ribs at cardinal & corner axes
    g.box(MID_X - 2, y, MID_Z - half - 1, MID_X + 2, y, MID_Z - half + 5, SURF.marbleCream, 'ashlar');
    g.box(MID_X - 2, y, MID_Z + half - 5, MID_X + 2, y, MID_Z + half + 1, SURF.marbleCream, 'ashlar');
    g.box(MID_X - half - 1, y, MID_Z - 2, MID_X - half + 5, y, MID_Z + 2, SURF.marbleCream, 'ashlar');
    g.box(MID_X + half - 5, y, MID_Z - 2, MID_X + half + 1, y, MID_Z + 2, SURF.marbleCream, 'ashlar');
    if (dy % 2 === 0) {
      g.box(MID_X - half - 1, y, MID_Z - half - 1, MID_X - half + 3, y, MID_Z - half + 3, SURF.bronzeMid, 'brass');
      g.box(MID_X + half - 3, y, MID_Z - half - 1, MID_X + half + 1, y, MID_Z - half + 3, SURF.bronzeMid, 'brass');
      g.box(MID_X - half - 1, y, MID_Z + half - 3, MID_X - half + 3, y, MID_Z + half + 1, SURF.bronzeMid, 'brass');
      g.box(MID_X + half - 3, y, MID_Z + half - 3, MID_X + half + 1, y, MID_Z + half + 1, SURF.bronzeMid, 'brass');
    }
  }

  // Imperial Crown Dome Lantern (DOME_TOP .. LANTERN_TOP) + Gilded Star-Crown Finial
  const lw = 18;
  g.box(MID_X - lw, DOME_TOP, MID_Z - lw, MID_X + lw, LANTERN_TOP, MID_Z - lw + 3, SURF.marbleCream, 'ashlar');
  g.box(MID_X - lw, DOME_TOP, MID_Z + lw - 3, MID_X + lw, LANTERN_TOP, MID_Z + lw, SURF.marbleCream, 'ashlar');
  g.box(MID_X - lw, DOME_TOP, MID_Z - lw, MID_X - lw + 3, LANTERN_TOP, MID_Z + lw, SURF.marbleCream, 'ashlar');
  g.box(MID_X + lw - 3, DOME_TOP, MID_Z - lw, MID_X + lw, LANTERN_TOP, MID_Z + lw, SURF.marbleCream, 'ashlar');
  g.box(MID_X - lw - 2, LANTERN_TOP - 2, MID_Z - lw - 2, MID_X + lw + 2, LANTERN_TOP, MID_Z + lw + 2, SURF.bronzeBright, 'brass');
  for (let dy = 0; dy <= 10; dy++) {
    const half = Math.max(1, 18 - dy * 2);
    g.box(MID_X - half, LANTERN_TOP + 1 + dy, MID_Z - half, MID_X + half, LANTERN_TOP + 1 + dy, MID_Z + half, dy % 2 === 0 ? SURF.verdigris : SURF.bronzeBright, 'brass');
  }
  g.box(MID_X, LANTERN_TOP + 12, MID_Z, MID_X, LANTERN_TOP + 15, MID_Z, SURF.bronzeBright, 'brass');

  // 5. High Arched Clerestory & Crown Lantern Pass-Through Real Glass Windows (24 panes >= 18)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 20, B - 20]) {
      buildClerestoryWindow(g, { face, plane, centerU: wx, y0: FLOOR1_Y + 16, halfW: 6, height: 22, paneRecords });
      buildClerestoryWindow(g, { face, plane, centerU: wx, y0: MID_Y + 8, halfW: 7, height: 26, paneRecords });
    }
  }
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 20, D_WALL - 20]) {
      buildClerestoryWindow(g, { face, plane, centerU: wz, y0: FLOOR1_Y + 16, halfW: 6, height: 22, paneRecords });
      buildClerestoryWindow(g, { face, plane, centerU: wz, y0: MID_Y + 8, halfW: 7, height: 26, paneRecords });
    }
  }
  // 8 Upper Imperial Crown Lantern Glass Windows (2 per face)
  for (const [face, plane] of [
    ['front', MID_Z + lw],
    ['rear', MID_Z - lw],
  ]) {
    for (const lx of [MID_X - 7, MID_X + 7]) {
      buildClerestoryWindow(g, { face, plane, centerU: lx, y0: DOME_TOP + 4, halfW: 4, height: 14, paneRecords });
    }
  }
  for (const [face, plane] of [
    ['left', MID_X - lw],
    ['right', MID_X + lw],
  ]) {
    for (const lz of [MID_Z - 7, MID_Z + 7]) {
      buildClerestoryWindow(g, { face, plane, centerU: lz, y0: DOME_TOP + 4, halfW: 4, height: 14, paneRecords });
    }
  }

  // 6. Royal Crimson-Gold Canopy Draperies & Ceremonial Standards (16 clothParts >= 14, pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 4 Monumental exterior front royal canopy draperies & standards
    [A + 36, PLATE - 22, D_WALL + 4, 11, 38, 0x8f2424],
    [MID_X - 24, PLATE - 22, D_WALL + 4, 11, 42, 0xc79f4e],
    [MID_X + 24, PLATE - 22, D_WALL + 4, 11, 42, 0xc79f4e],
    [B - 36, PLATE - 22, D_WALL + 4, 11, 38, 0x8f2424],
    // 2 Rear sanctuary royal banners
    [MID_X - 24, PLATE - 22, C - 9, 10, 36, 0x8f2424],
    [MID_X + 24, PLATE - 22, C - 9, 10, 36, 0x8f2424],
    // 4 Exterior side colonnade ceremonial standards
    [A - 9, PLATE - 22, MID_Z - 22, 10, 36, 0x8f2424],
    [A - 9, PLATE - 22, MID_Z + 22, 10, 36, 0xc79f4e],
    [B + 9, PLATE - 22, MID_Z - 22, 10, 36, 0x8f2424],
    [B + 9, PLATE - 22, MID_Z + 22, 10, 36, 0xc79f4e],
    // 6 Tall interior baldachin canopy draperies framing the throne dais & star-crown screen
    [MID_X - 30, PLATE - 20, MID_Z - 32, 12, 44, 0x8f2424],
    [MID_X + 30, PLATE - 20, MID_Z - 32, 12, 44, 0x8f2424],
    [MID_X - 36, PLATE - 20, MID_Z, 12, 44, 0xc79f4e],
    [MID_X + 36, PLATE - 20, MID_Z, 12, 44, 0xc79f4e],
    [MID_X - 30, PLATE - 20, MID_Z + 28, 12, 40, 0x8f2424],
    [MID_X + 30, PLATE - 20, MID_Z + 28, 12, 40, 0x8f2424],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      tint,
    });
  }

  // 7. Sanctuary Interior: 3-Step Throne Dais, Obsidian-Bronze High-Back Throne & Star-Crown Relief Screen
  // 3-stepped monumental obsidian & marble central throne dais
  g.box(MID_X - 34, FLOOR1_Y + 1, C + 14, MID_X + 34, FLOOR1_Y + 4, MID_Z + 12, SURF.obsidianMid, 'stone');
  g.box(MID_X - 28, FLOOR1_Y + 5, C + 18, MID_X + 28, FLOOR1_Y + 8, MID_Z + 6, SURF.marbleCream, 'ashlar');
  g.box(MID_X - 22, FLOOR1_Y + 9, C + 22, MID_X + 22, FLOOR1_Y + 12, MID_Z, SURF.obsidianDark, 'stone');
  // Gilded bronze dais trim strips
  g.box(MID_X - 22, FLOOR1_Y + 12, MID_Z, MID_X + 22, FLOOR1_Y + 12, MID_Z + 1, SURF.bronzeBright, 'brass');

  // Obsidian-and-bronze high-back imperial throne on top of the 3-step dais
  const tz = C + 44;
  g.box(MID_X - 10, FLOOR1_Y + 13, tz - 6, MID_X + 10, FLOOR1_Y + 21, tz + 8, SURF.obsidianDark, 'stone');
  g.box(MID_X - 8, FLOOR1_Y + 22, tz - 4, MID_X + 8, FLOOR1_Y + 24, tz + 6, SURF.crimsonRoyal, 'silk');
  // Stepped throne armrests inlaid with bronze
  g.box(MID_X - 11, FLOOR1_Y + 22, tz - 6, MID_X - 8, FLOOR1_Y + 30, tz + 7, SURF.obsidianMid, 'stone');
  g.box(MID_X + 8, FLOOR1_Y + 22, tz - 6, MID_X + 11, FLOOR1_Y + 30, tz + 7, SURF.obsidianMid, 'stone');
  g.box(MID_X - 11, FLOOR1_Y + 30, tz - 6, MID_X - 8, FLOOR1_Y + 31, tz + 8, SURF.bronzeBright, 'brass');
  g.box(MID_X + 8, FLOOR1_Y + 30, tz - 6, MID_X + 11, FLOOR1_Y + 31, tz + 8, SURF.bronzeBright, 'brass');
  // Tall tapering obsidian & gilded-bronze high-back throne spire
  g.box(MID_X - 9, FLOOR1_Y + 22, tz - 7, MID_X + 9, FLOOR1_Y + 46, tz - 4, SURF.obsidianDark, 'stone');
  g.box(MID_X - 6, FLOOR1_Y + 47, tz - 7, MID_X + 6, FLOOR1_Y + 54, tz - 4, SURF.obsidianMid, 'stone');
  g.box(MID_X - 3, FLOOR1_Y + 26, tz - 4, MID_X + 3, FLOOR1_Y + 52, tz - 3, SURF.bronzeBright, 'brass');

  // Giant Star-Crown Relief Stone Screen (Reredos) rising behind the throne
  const sz = C + 26;
  g.box(MID_X - 28, FLOOR1_Y + 13, sz - 3, MID_X + 28, FLOOR1_Y + 58, sz + 2, SURF.marbleCream, 'ashlar');
  g.box(MID_X - 20, FLOOR1_Y + 59, sz - 3, MID_X + 20, FLOOR1_Y + 70, sz + 2, SURF.stoneLight, 'ashlar');
  g.box(MID_X - 26, FLOOR1_Y + 16, sz + 2, MID_X + 26, FLOOR1_Y + 56, sz + 3, SURF.obsidianMid, 'stone');
  // Sculpted radial gilded-bronze Star-Crown emblem in relief on the screen
  g.box(MID_X - 16, FLOOR1_Y + 44, sz + 3, MID_X + 16, FLOOR1_Y + 47, sz + 4, SURF.bronzeBright, 'brass');
  g.box(MID_X - 3, FLOOR1_Y + 30, sz + 3, MID_X + 3, FLOOR1_Y + 64, sz + 4, SURF.bronzeBright, 'brass');
  g.box(MID_X - 11, FLOOR1_Y + 38, sz + 3, MID_X + 11, FLOOR1_Y + 54, sz + 4, SURF.bronzeMid, 'brass');
  g.box(MID_X - 6, FLOOR1_Y + 41, sz + 4, MID_X + 6, FLOOR1_Y + 51, sz + 5, SURF.bronzeBright, 'brass');

  // Interior dry ceremonial braziers flanking the 3-step throne dais
  buildDryCeremonialBrazier(g, MID_X - 34, FLOOR1_Y + 1, MID_Z + 18);
  buildDryCeremonialBrazier(g, MID_X + 34, FLOOR1_Y + 1, MID_Z + 18);

  // 8. Bronze Eternal Ceremonial Pillar Lamps (Exterior & Interior Processional Approach)
  buildEternalPillarLamp(g, MID_X - 20, FLOOR1_Y + 1, D_WALL + 4, 24);
  buildEternalPillarLamp(g, MID_X + 20, FLOOR1_Y + 1, D_WALL + 4, 24);
  buildEternalPillarLamp(g, A - 6, FLOOR1_Y + 1, MID_Z, 22);
  buildEternalPillarLamp(g, B + 6, FLOOR1_Y + 1, MID_Z, 22);
  for (const lz of [MID_Z - 14, MID_Z + 16, D_WALL - 24]) {
    buildEternalPillarLamp(g, MID_X - 26, FLOOR1_Y + 1, lz, 24);
    buildEternalPillarLamp(g, MID_X + 26, FLOOR1_Y + 1, lz, 24);
  }

  // Carve solid backing voxels inside glass pane openings so occlusion <= 10%
  if (!isLod1) {
    for (const p of paneRecords) {
      const rotY = Number(p.rotY || 0);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const nx = sinY;
      const nz = cosY;
      const uw = (p.w * 1.05) / VS;
      const vh = (p.h * 1.05) / VS;
      const nu = Math.max(2, Math.ceil(uw));
      const nv = Math.max(2, Math.ceil(vh));
      for (let iu = 0; iu <= nu; iu += 1) {
        const u = (iu / nu - 0.5) * uw;
        for (let iv = 0; iv <= nv; iv += 1) {
          const v = (iv / nv - 0.5) * vh;
          for (let d = -3; d <= 3; d += 1) {
            const x = Math.round(p.x + u * cosY + d * nx);
            const y = Math.round(p.y + v);
            const z = Math.round(p.z - u * sinY + d * nz);
            if (typeof g.clear === 'function') g.clear(x, y, z);
            else g.set(x, y, z, 0);
          }
        }
      }
    }
  }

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
        phase: idx * 0.48,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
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
    skirtStyle: 'three_tier_imperial_throne_altar_plinth_and_processional_stairs',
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
  if (Array.isArray(handle?.clothParts) && handle.clothParts.length > 0 && handle?.object3D?.buffers) {
    const invVs = 1 / VS;
    const solid = new Set();
    for (const b of handle.object3D.buffers) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(String(b?.materialKey || b?.name || ''))) continue;
      const p = b?.positions;
      if (!p) continue;
      const idx = b?.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = (idx ? Number(idx[t * 3]) : t * 3) * 3;
        const i1 = (idx ? Number(idx[t * 3 + 1]) : t * 3 + 1) * 3;
        const i2 = (idx ? Number(idx[t * 3 + 2]) : t * 3 + 2) * 3;
        solid.add(`${Math.floor(p[i0] * invVs)},${Math.floor(p[i0 + 1] * invVs)},${Math.floor(p[i0 + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i1] * invVs)},${Math.floor(p[i1 + 1] * invVs)},${Math.floor(p[i1 + 2] * invVs)}`);
        solid.add(`${Math.floor(p[i2] * invVs)},${Math.floor(p[i2 + 1] * invVs)},${Math.floor(p[i2 + 2] * invVs)}`);
        solid.add(`${Math.floor(((p[i0] + p[i1] + p[i2]) / 3) * invVs)},${Math.floor(((p[i0 + 1] + p[i1 + 1] + p[i2 + 1]) / 3) * invVs)},${Math.floor(((p[i0 + 2] + p[i1 + 2] + p[i2 + 2]) / 3) * invVs)}`);
      }
    }
    const snapped = handle.clothParts.map((cp) => {
      if (!cp || !Array.isArray(cp.position) || !Array.isArray(cp.size)) return cp;
      const [px, py, pz] = cp.position;
      const [w, h] = cp.size;
      const rotY = Array.isArray(cp.rotation) ? Number(cp.rotation[1] || 0) : Number(cp.rotationY ?? cp.rotY ?? (cp.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(cp.pin || cp.pinnedEdge || 'top').toLowerCase();
      const qx = pin === 'left' ? px - w * 0.5 * cosY : pin === 'right' ? px + w * 0.5 * cosY : px;
      const qy = pin === 'bottom' ? py - h * 0.5 : pin === 'top' ? py + h * 0.5 : py;
      const qz = pin === 'left' ? pz + w * 0.5 * sinY : pin === 'right' ? pz - w * 0.5 * sinY : pz;
      const ix = Math.floor(qx * invVs);
      const iy = Math.floor(qy * invVs);
      const iz = Math.floor(qz * invVs);
      if (solid.has(`${ix},${iy},${iz}`)) return cp;
      for (let r = 1; r <= 12; r += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          for (let dy = -r; dy <= r; dy += 1) {
            for (let dz = -r; dz <= r; dz += 1) {
              if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
              if (solid.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
                return Object.freeze({ ...cp, position: Object.freeze([+(px + dx * VS).toFixed(4), +(py + dy * VS).toFixed(4), +(pz + dz * VS).toFixed(4)]) });
              }
            }
          }
        }
      }
      return cp;
    });
    handle.clothParts = Object.freeze(snapped);
  }
  return handle;
}
export const buildVisual = build;
