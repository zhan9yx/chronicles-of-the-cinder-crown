/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_estate_portal_pavilion.js
 * Session 4 LA06 Batch A - Freeport Estate Portal Pavilion (`c9_fpt_estate_portal_pavilion`).
 *
 * V3 Mastercraft 1-story octagonal waterfront portal pavilion (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Octagonal Stone Platform & 4-Way Approach Stairs: 100% grounded to gy = 0 with flush bronze 8-pointed
 *   compass-star inlaid pavilion floor leaving the central portal interaction zone completely unobstructed.
 * - Four-Way Symmetric Harbor Stone Arch Porticoes: 8 stepped stone columns, corbelled brackets, arched sidelights,
 *   nautical navigation lanterns (`emissive_lamp`), and 4 freeport banners (`clothParts = 4`).
 * - Double-Tiered Blue-Copper Pointed Cupola & Starlight Lantern: flared lower copper eaves, glazed clerestory drum,
 *   bronze-ribbed blue-copper dome, and rooftop glazed starlight beacon lantern (`glassPanes = 16`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_estate_portal_pavilion';

const VS = 1 / 16; // 0.0625m (building civic lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 88; // Lower pavilion cornice plate (74 cells = 4.625m)

// Main octagonal pavilion envelope
const A = 24;
const B = 136;
const C = 24;
const D = 136;
const MID = Math.floor((A + B) / 2); // 80

const GRID_W = 160;
const GRID_H = 186;
const GRID_D = 160;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.625m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(34 * VS).toFixed(5),
    height: +(46 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 34,
    heightCells: 46,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'estate_portal_rotunda',
      name: '领地渡坊八角传送星台厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'portal_pavilion',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'estate_portal_pavilion',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeCopperTile(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    toX: (cellX) => +((cellX - cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +(-(GRADE * VS)).toFixed(5),
  };
}

function fillOctagon(g, cx, cz, y0, y1, radius, colorFn, innerCut = 0, mat = 1) {
  const cut = Math.round(radius * 1.414);
  const inCut = innerCut > 0 ? Math.round(innerCut * 1.414) : 0;
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const adz = Math.abs(dz);
      for (let dx = -radius; dx <= radius; dx += 1) {
        const adx = Math.abs(dx);
        if (adx + adz > cut) continue;
        if (innerCut > 0 && adx <= innerCut && adz <= innerCut && adx + adz <= inCut) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        g.set(gx, y, gz, colorFn(gx, y, gz), mat);
      }
    }
  }
}

function cutWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 5,
  height = 18,
  frameFn,
  mullionFn,
  tint = 0x8ad0e0,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 7);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const oMin = Math.min(wallOuter - inwardSign * 2, wallOuter);
  const oMax = Math.max(wallOuter - inwardSign * 2, wallOuter);
  const jMin = Math.min(wallOuter - inwardSign * 1, wallOuter);
  const jMax = Math.max(wallOuter - inwardSign * 1, wallOuter);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn);
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 2, oMax, frameFn);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn);
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.4 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(oMin, y0 - 2, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn);
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 2, u1 + 2, frameFn);
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn);
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.52), u0, mullionPlane, y0 + Math.floor(height * 0.52), u1, mullionFn);
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.4 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function addNauticalLantern(g, x, y, z, brass, lamp) {
  g.box(x - 1, y + 4, z - 1, x + 1, y + 5, z + 1, brass, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 3, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, brass, 'forged_metal');
}

function buildPortalPavilion(g, pal, glassSpecs) {
  const { wall, plinth, quoin, floorStone, darkOak, blueCopper, brass, lamp } = pal;

  // 1. Solid octagonal stone portal platform grounded 100% to gy = 0 (minY = -0.875m)
  fillOctagon(g, MID, MID, 0, GRADE - 1, 60, plinth);
  fillOctagon(g, MID, MID, GRADE, GRADE + 1, 56, floorStone);

  // Flush 8-pointed compass-star bronze inlay centered on the pavilion floor (gy = GRADE + 1)
  // Zero raised obstacles in the center so players walk straight into the portal zone
  for (let dz = -30; dz <= 30; dz += 1) {
    for (let dx = -30; dx <= 30; dx += 1) {
      const r = Math.hypot(dx, dz);
      const isRing = (r >= 26.5 && r <= 29.0) || (r >= 13.5 && r <= 15.2);
      const isAxis = r <= 28.0 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
      const isDiag = r <= 23.0 && (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
      if (isRing || isAxis || isDiag) {
        const gx = MID + dx;
        const gz = MID + dz;
        g.set(gx, GRADE + 1, gz, brass(gx, GRADE + 1, gz), 'forged_metal');
      }
    }
  }

  // 2. Main 1-story octagonal-cornered pavilion perimeter wall (A..B, C..D, gy = GRADE+2 .. PLATE)
  g.box(A, GRADE + 2, C, B, PLATE, D, wall);
  g.clearBox(A + 6, GRADE + 2, C + 6, B - 6, PLATE - 2, D - 6);
  // Chamfer outer corners into an octagonal silhouette while keeping 4 cardinal portico walls proud
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 14; i += 1) {
        const cx = sx < 0 ? A + i : B - i;
        const cz0 = sz < 0 ? C : D - (13 - i);
        const cz1 = sz < 0 ? C + (13 - i) : D;
        g.clearBox(cx, GRADE + 2, cz0, cx, PLATE, cz1);
      }
    }
  }

  // Projecting stone stringcourses & corbelled cornice around the 4 portico walls
  for (const by of [GRADE + 2, GRADE + 20, PLATE - 4]) {
    const proj = by === PLATE - 4 ? 3 : 2;
    g.box(A + 12, by, C - proj, B - 12, by + 2, C + 1, quoin);
    g.box(A + 12, by, D - 1, B - 12, by + 2, D + proj, quoin);
    g.box(A - proj, by, C + 12, A + 1, by + 2, D - 12, quoin);
    g.box(B - 1, by, C + 12, B + proj, by + 2, D - 12, quoin);
  }

  // 3. Four-Way Symmetric Harbor Stone Arch Porticoes, 8 Stepped Columns, Approach Stairs & Sidelights
  const cardinalFaces = [
    { face: 'front', axis: 'z', plane: D, inSign: -1, outSign: 1 },
    { face: 'rear', axis: 'z', plane: C, inSign: 1, outSign: -1 },
    { face: 'left', axis: 'x', plane: A, inSign: 1, outSign: -1 },
    { face: 'right', axis: 'x', plane: B, inSign: -1, outSign: 1 },
  ];

  for (const cf of cardinalFaces) {
    const wf = wallFrame(g, cf.face, cf.plane);
    // Twin stepped stone portal columns framing each cardinal archway (8 columns total!)
    steppedPier(wf, { center: MID - 22, base: 0, spring: PLATE - 4, half: 4, stone: quoin, trim: plinth });
    steppedPier(wf, { center: MID + 22, base: 0, spring: PLATE - 4, half: 4, stone: quoin, trim: plinth });

    // Wide open arched harbor portal + grounded approach steps
    if (cf.axis === 'z') {
      g.clearBox(MID - 17, GRADE + 2, cf.plane - 8, MID + 17, GRADE + 48, cf.plane + 8);
      for (let s = 0; s < 3; s += 1) {
        const sz = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = GRADE + 1 - s;
        g.box(MID - 20, 0, Math.min(sz, sz + cf.outSign), MID + 20, topY, Math.max(sz, sz + cf.outSign), quoin);
      }
      // Carved stone corbel brackets under eaves
      for (let kx = MID - 36; kx <= MID + 36; kx += 12) {
        g.box(kx - 1, PLATE - 9, cf.plane + cf.outSign, kx + 1, PLATE - 5, cf.plane + cf.outSign * 4, plinth);
      }
      // Nautical navigation lantern & banner bracket on each cardinal portico
      addNauticalLantern(g, MID - 22, GRADE + 38, cf.plane + cf.outSign * 6, brass, lamp);
      addNauticalLantern(g, MID + 22, GRADE + 38, cf.plane + cf.outSign * 6, brass, lamp);
      g.box(MID - 1, PLATE - 10, cf.plane + cf.outSign * 2, MID + 1, PLATE - 9, cf.plane + cf.outSign * 11, brass, 'forged_metal');
    } else {
      g.clearBox(cf.plane - 8, GRADE + 2, MID - 17, cf.plane + 8, GRADE + 48, MID + 17);
      for (let s = 0; s < 3; s += 1) {
        const sx = cf.plane + cf.outSign * (s * 2 + 2);
        const topY = GRADE + 1 - s;
        g.box(Math.min(sx, sx + cf.outSign), 0, MID - 20, Math.max(sx, sx + cf.outSign), topY, MID + 20, quoin);
      }
      for (let kz = MID - 36; kz <= MID + 36; kz += 12) {
        g.box(cf.plane + cf.outSign, PLATE - 9, kz - 1, cf.plane + cf.outSign * 4, PLATE - 5, kz + 1, plinth);
      }
      addNauticalLantern(g, cf.plane + cf.outSign * 6, GRADE + 38, MID - 22, brass, lamp);
      addNauticalLantern(g, cf.plane + cf.outSign * 6, GRADE + 38, MID + 22, brass, lamp);
      g.box(cf.plane + cf.outSign * 2, PLATE - 10, MID - 1, cf.plane + cf.outSign * 11, PLATE - 9, MID + 1, brass, 'forged_metal');
    }

    archRing(wf, {
      center: MID,
      spring: GRADE + 32,
      radius: 17,
      thickness: 4,
      depth: 6,
      stone: quoin,
      joint: 0x56606b,
      key: brass,
    });

    // Twin flanking glazed sidelight windows per cardinal face (4 faces x 2 = 8 glassPanes)
    for (const su of [MID - 35, MID + 35]) {
      cutWindow(g, glassSpecs, {
        axis: cf.axis,
        wallOuter: cf.plane,
        inwardSign: cf.inSign,
        centerU: su,
        y0: GRADE + 24,
        halfU: 5,
        height: 24,
        frameFn: quoin,
        mullionFn: darkOak,
      });
    }
  }

  // 4. Double-Tiered Blue-Copper Pointed Cupola Dome (重檐蓝铜攒尖穹顶, gy = PLATE..146)
  // Lower flared octagonal copper eave skirt (gy = PLATE-2 .. PLATE+16)
  for (let i = 0; i < 18; i += 1) {
    const r = Math.round(62 - i * 1.15);
    fillOctagon(g, MID, MID, PLATE - 2 + i, PLATE - 2 + i, r, blueCopper, Math.max(0, r - 6));
  }
  // Glazed Octagonal Clerestory Drum (gy = 104..120, radius = 40)
  fillOctagon(g, MID, MID, 104, 120, 40, quoin, 34);
  // 4 cardinal arched clerestory windows around the drum (+4 glassPanes -> 12)
  for (const cf of cardinalFaces) {
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: MID + cf.outSign * 40,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: 106,
      halfU: 8,
      height: 12,
      frameFn: quoin,
      mullionFn: darkOak,
    });
  }
  // Upper pointed blue-copper ribbed cupola dome (gy = 120..148)
  for (let i = 0; i < 28; i += 1) {
    const t = i / 27;
    const r = Math.max(12, Math.round(44 * Math.cos(t * Math.PI * 0.44)));
    fillOctagon(g, MID, MID, 120 + i, 120 + i, r, blueCopper, Math.max(0, r - 5));
    // 8 raised bronze meridian ribs ascending the cupola dome
    for (const dx of [-r, 0, r]) {
      for (const dz of [-r, 0, r]) {
        if (dx === 0 && dz === 0) continue;
        if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
        g.set(MID + dx, 120 + i, MID + dz, brass(MID + dx, 120 + i, MID + dz), 'forged_metal');
      }
    }
  }

  // 5. Crown Starlight Skylight Glass Lantern (顶部星辉采光玻璃灯笼, gy = 148..178)
  fillOctagon(g, MID, MID, 148, 166, 14, quoin, 10);
  // 4 cardinal transparent glass lantern panes (+4 glassPanes -> 16 total!)
  for (const cf of cardinalFaces) {
    cutWindow(g, glassSpecs, {
      axis: cf.axis,
      wallOuter: MID + cf.outSign * 14,
      inwardSign: cf.inSign,
      centerU: MID,
      y0: 150,
      halfU: 4,
      height: 12,
      frameFn: quoin,
      mullionFn: brass,
      tint: 0xb8ecff,
    });
  }
  // Glowing starlight beacon core centered inside the glazed lantern cupola
  g.box(MID - 4, 152, MID - 4, MID + 4, 162, MID + 4, lamp, 'emissive_lamp');
  // Pointed copper lantern cap & brass nautical star finial
  for (let i = 0; i < 10; i += 1) {
    const r = Math.max(2, 16 - Math.round(i * 1.45));
    fillOctagon(g, MID, MID, 166 + i, 166 + i, r, blueCopper);
  }
  g.box(MID - 1, 176, MID - 1, MID + 1, 184, MID + 1, brass, 'forged_metal');
  g.box(MID - 4, 179, MID, MID + 4, 181, MID, brass, 'forged_metal');
  g.box(MID, 179, MID - 4, MID, 181, MID + 4, brass, 'forged_metal');
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID + 0.5);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);

  const windows = Object.freeze(
    glassSpecs.slice(0, 8).map((gs) => {
      const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
      if (gs.axis === 'x') {
        const sgn = gs.cellX < MID ? -1 : 1;
        return Object.freeze({
          x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
          z: mapper.toZ(gs.cellZ),
          hx: 0.42,
          hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
        });
      }
      const sgn = gs.cellZ < MID ? -1 : 1;
      return Object.freeze({
        x: mapper.toX(gs.cellX),
        z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
        hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
        hz: 0.42,
      });
    })
  );

  return Object.freeze({
    mode: 'procedural',
    culture: 'freeport',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'portal_pavilion',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: roomCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(17 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows,
        stairs: Object.freeze([]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x7c8287, 0xa8afb5),
    plinth: makeAshlar(0x4c5259, 0x676f78),
    quoin: makeAshlar(0xa8afb5, 0xc8cfd4),
    floorStone: makeAshlar(0x9ca4ab, 0xbec7cf),
    darkOak: makeTimber(0x4a3524),
    blueCopper: makeCopperTile(0x2f758a),
    brass: makeMetal(0xd4aa4e),
    lamp: () => 0xd9f2ff,
  };

  const glassSpecs = [];
  buildPortalPavilion(g, pal, glassSpecs);

  const mapper = makeGridMapper(g);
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

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        axis: gs.axis,
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  // 4 Freeport portal pavilion banners hung on all 4 cardinal porticoes
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(MID), mapper.toY(PLATE - 29), mapper.toZ(D + 9.5)]),
      size: Object.freeze([0.9, 2.4]),
      tint: 0x1e5c82,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(MID), mapper.toY(PLATE - 29), mapper.toZ(C - 9.5)]),
      size: Object.freeze([0.9, 2.4]),
      tint: 0x1e5c82,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(A - 9.5), mapper.toY(PLATE - 29), mapper.toZ(MID)]),
      size: Object.freeze([0.9, 2.4]),
      axis: 'x',
      tint: 0xc99a38,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(B + 9.5), mapper.toY(PLATE - 29), mapper.toZ(MID)]),
      size: Object.freeze([0.9, 2.4]),
      axis: 'x',
      tint: 0xc99a38,
      pin: 'top',
      amplitude: 0.13,
      phase: 2.0,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  };

  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8859,"y":0,"z":0.1172},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8859,"y":0,"z":-0.6328},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8859,"y":0,"z":0.1172},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8859,"y":0,"z":1.1297},"yaw":3.1416},"contactLocal":{"position":{"x":0.8859,"y":0,"z":0.3797},"yaw":3.1416},"exitLocal":{"position":{"x":0.8859,"y":0,"z":1.1297},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.6328,"y":0.85,"z":0.0672},"yaw":3.1416},"contactLocal":{"position":{"x":0.6328,"y":0.85,"z":-0.6328},"yaw":3.1416},"exitLocal":{"position":{"x":0.6328,"y":0.85,"z":0.0672},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8859,0,-0.6328],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8859,0,0.3797]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.6328,0.85,-0.6328]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.2376,12.3625,9.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7956,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.539,"z":0,"hx":1.6673,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.7073,"z":0,"hx":1.499,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.7053,0,0],[0.9578,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.539,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.7073,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.7956,"z":0,"hx":1.4108,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.4508,"z":0,"hx":1.7556,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.0902,0,0],[0.573,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.7956,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.4508,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
