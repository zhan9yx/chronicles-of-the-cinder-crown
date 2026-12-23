/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_canopy_lantern_bridge.js
 * Session 4 LA05 Batch B - Wildbough Canopy Lantern Bridge (`c9_cap_wb_canopy_lantern_bridge`).
 *
 * V3 Mastercraft 1-story arched woodland covered bridge (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - Twin Stone-and-Timber Bridgehead Pavilions (West & East): 100% grounded to gy = 0 with gnarled root-wrapped piers,
 *   stone approach stairs, grand arched portals, carved timber corbels, and flared verdigris-copper upturned eaves.
 * - Central Arched Truss Covered Span: unobstructed walkable arched timber deck flanked by openwork leaf balustrades,
 *   draped emerald vines, glazed clerestory gallery bays (`glassPanes >= 12`), hanging brass-caged warm lanterns
 *   (`emissive_lamp`), and 4 woodland banners (`clothParts = 4`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_cap_wb_canopy_lantern_bridge';

const VS = 1 / 16; // 0.0625m (building civic lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const PLATE = 86; // Bridgehead pavilion eave plate (72 cells = 4.5m)

// Overall bridge envelope (spans along X, open walkthrough West <-> East)
const A = 20;
const B = 204;
const C = 34;
const D = 90;
const MID = Math.floor((A + B) / 2); // 112
const MID_Z = Math.floor((C + D) / 2); // 62

const GRID_W = 224;
const GRID_H = 148;
const GRID_D = 124;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((PLATE - GRADE) * VS).toFixed(6); // 4.5m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(32 * VS).toFixed(5),
    height: +(46 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: A,
    cellY: GRADE,
    cellZ: MID_Z,
    widthCells: 32,
    heightCells: 46,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'canopy_lantern_walkway',
      name: '树冠提灯廊桥步行通廊',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'covered_bridge',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'canopy_lantern_bridge',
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

function makeFoliage(loHex, hiHex) {
  return (x, y, z) => {
    const h = Math.abs(((x * 37) ^ (y * 19) ^ (z * 53)) % 11);
    return h < 4 ? loHex : hiHex;
  };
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

function addGlassLantern(g, glassSpecs, x, y, z, brass, lamp) {
  // Brass hanging chain & hood
  g.box(x, y + 5, z, x, y + 10, z, brass, 'forged_metal');
  g.box(x - 2, y + 4, z - 2, x + 2, y + 5, z + 2, brass, 'forged_metal');
  g.box(x - 2, y - 1, z - 2, x + 2, y - 1, z + 2, brass, 'forged_metal');
  // Four slender brass corner posts around glowing core
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(x + dx, y, z + dz, x + dx, y + 3, z + dz, brass, 'forged_metal');
    }
  }
  g.box(x - 1, y, z - 1, x + 1, y + 3, z + 1, lamp, 'emissive_lamp');
  // Real transparent glass pane on outer face of lantern cage
  if (glassSpecs) {
    glassSpecs.push({
      axis: 'z',
      cellX: x + 0.5,
      cellY: y + 2,
      cellZ: z + 2.2,
      wCells: 4,
      hCells: 4,
      tint: 0xd9e8b8,
    });
  }
}

function cutPavilionWindow(g, glassSpecs, {
  wallOuter,
  inwardSign,
  centerX,
  y0,
  halfW = 7,
  height = 20,
  frameFn,
  mullionFn,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerX - halfW;
  const u1 = centerX + halfW;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const oMin = Math.min(wallOuter - inwardSign * 2, wallOuter);
  const oMax = Math.max(wallOuter - inwardSign * 2, wallOuter);
  const jMin = Math.min(wallOuter - inwardSign * 1, wallOuter);
  const jMax = Math.max(wallOuter - inwardSign * 1, wallOuter);

  g.clearBox(u0, y0, d0, u1, y1, d1);
  g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn);
  g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn);
  g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn);
  g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn);
  g.box(centerX, y0, mullionPlane, centerX, y1, mullionPlane, mullionFn);
  g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn);
  glassSpecs.push({
    axis: 'z',
    cellX: centerX + 0.5,
    cellY: y0 + height * 0.5,
    cellZ: wallOuter + inwardSign * 2.4 + 0.5,
    wCells: u1 - u0 + 1,
    hCells: height,
    tint: 0x9fd0c4,
  });
}

function buildBridgeheadPavilions(g, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, plank, copperRoof, brass, foliage, lamp } = pal;

  // Symmetric West (x = 20..58) and East (x = 166..204) Bridgehead Pavilions
  const ends = [
    { x0: A, x1: 58, outerX: A, outerSign: -1, midX: 39 },
    { x0: 166, x1: B, outerX: B, outerSign: 1, midX: 185 },
  ];

  for (const end of ends) {
    const { x0, x1, outerX, outerSign, midX } = end;

    // 1. Solid stone plinth & gnarled root-wrapped bridgehead foundation grounded to gy = 0
    g.box(x0 - 2, 0, C - 2, x1 + 2, GRADE + 6, D + 2, plinth);
    g.box(x0, GRADE + 7, C, x1, PLATE, D, wall);
    // Hollow interior pavilion room & clear walkthrough passage along X
    g.clearBox(x0 + 5, GRADE + 7, C + 6, x1 - 5, PLATE - 2, D - 6);
    g.box(x0, GRADE + 6, C + 4, x1, GRADE + 7, D - 4, plank);

    // Gnarled ancient timber root buttresses clasping the stone plinth corners down to gy = 0
    for (const rz of [C - 2, D + 2]) {
      const rOut = rz < MID_Z ? -1 : 1;
      strand(g, [[midX - 10, 0, rz + rOut * 4], [midX - 12, GRADE + 16, rz]], darkOak, 2.4);
      strand(g, [[midX + 10, 0, rz + rOut * 4], [midX + 12, GRADE + 16, rz]], darkOak, 2.4);
    }

    // Stepped stone approach stairs descending cleanly to gy = 0 on outer entrance
    for (let s = 0; s < 4; s += 1) {
      const sx = outerX + outerSign * (s * 2 + 1);
      const topY = GRADE + 6 - s * 2;
      g.box(
        Math.min(sx, sx + outerSign),
        0,
        MID_Z - 18,
        Math.max(sx, sx + outerSign),
        topY,
        MID_Z + 18,
        quoin
      );
    }

    // 2. Outer Entrance Portal (Left x = A or Right x = B): tall woodland arch, stepped piers & corbels
    const face = outerSign < 0 ? 'left' : 'right';
    const owf = wallFrame(g, face, outerX);
    steppedPier(owf, { center: C + 4, base: 0, spring: PLATE - 4, half: 4, stone: quoin, trim: plinth });
    steppedPier(owf, { center: D - 4, base: 0, spring: PLATE - 4, half: 4, stone: quoin, trim: plinth });
    // Clear arched pedestrian entrance portal (z = MID_Z - 16 .. MID_Z + 16, gy = GRADE+7 .. GRADE+54)
    g.clearBox(outerX - 6, GRADE + 7, MID_Z - 16, outerX + 6, GRADE + 54, MID_Z + 16);
    archRing(owf, {
      center: MID_Z,
      spring: GRADE + 38,
      radius: 16,
      thickness: 4,
      depth: 6,
      stone: quoin,
      joint: 0x565e52,
      key: brass,
    });
    // Inner span portal opening seamlessly onto the arched bridge deck
    const innerX = outerSign < 0 ? x1 : x0;
    g.clearBox(innerX - 6, GRADE + 7, MID_Z - 16, innerX + 6, GRADE + 54, MID_Z + 16);

    // Carved timber corbel brackets supporting flared copper eaves on outer entrance
    const cx0 = outerSign < 0 ? outerX - 6 : outerX + 1;
    const cx1 = outerSign < 0 ? outerX - 1 : outerX + 6;
    for (const kz of [C + 12, MID_Z - 12, MID_Z + 12, D - 12]) {
      g.box(cx0, PLATE - 9, kz - 1, cx1, PLATE - 5, kz + 1, darkOak);
    }
    // Entrance hanging lanterns flanking the portal
    addGlassLantern(g, null, outerX + outerSign * 5, GRADE + 42, MID_Z - 20, brass, lamp);
    addGlassLantern(g, null, outerX + outerSign * 5, GRADE + 42, MID_Z + 20, brass, lamp);

    // 3. Front (+Z, z = D) & Rear (-Z, z = C) Pavilion Facades: stepped piers, glazed windows & banner poles
    for (const zFace of ['front', 'rear']) {
      const zPlane = zFace === 'front' ? D : C;
      const inSign = zFace === 'front' ? -1 : 1;
      const outSign = -inSign;
      const wf = wallFrame(g, zFace, zPlane);
      steppedPier(wf, { center: x0 + 4, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
      steppedPier(wf, { center: x1 - 4, base: 0, spring: PLATE - 4, half: 3, stone: quoin, trim: plinth });
      // Glazed pavilion side window (4 glassPanes across 2 pavilions x 2 faces)
      cutPavilionWindow(g, glassSpecs, {
        wallOuter: zPlane,
        inwardSign: inSign,
        centerX: midX,
        y0: GRADE + 26,
        halfW: 8,
        height: 24,
        frameFn: quoin,
        mullionFn: darkOak,
      });
      // Projecting iron/brass banner pole for woodland guild flags (clothParts = 4)
      const innerPierX = outerSign < 0 ? x1 - 4 : x0 + 4;
      g.box(innerPierX - 1, PLATE - 10, zPlane + outSign * 1, innerPierX + 1, PLATE - 9, zPlane + outSign * 10, brass, 'forged_metal');
      // Draped woodland vine clusters along pavilion frieze
      for (let vx = x0 + 6; vx <= x1 - 6; vx += 6) {
        const drop = 5 + ((vx * 7) % 7);
        g.box(vx - 1, PLATE - drop, zPlane + outSign, vx + 1, PLATE - 1, zPlane + outSign * 2, foliage);
      }
    }

    // 4. Flared Verdigris-Copper Upturned Pavilion Roof (翠铜飞檐桥顶亭盖) + Brass Spire Finial
    lockRoof(g, {
      x0,
      x1,
      z0: C,
      z1: D,
      plate: PLATE,
      rise: 30,
      hip: true,
      kick: 7,
      sag: 2,
      cover: copperRoof,
      wall,
      over: 8,
    });
    g.box(midX - 2, PLATE + 30, MID_Z - 2, midX + 2, PLATE + 37, MID_Z + 2, brass, 'forged_metal');
    g.box(midX - 1, PLATE + 38, MID_Z - 1, midX + 1, PLATE + 46, MID_Z + 1, brass, 'forged_metal');
  }
}

function buildArchedCanopySpan(g, pal, glassSpecs) {
  const { plinth, quoin, oak, darkOak, plank, copperRoof, brass, foliage, lamp } = pal;

  // 1. Twin intermediate stone-and-root bridge piers grounded 100% solid to gy = 0 (x = 58..70 & x = 154..166)
  for (const px0 of [58, 154]) {
    g.box(px0, 0, C + 2, px0 + 12, GRADE + 10, D - 2, plinth);
    g.box(px0 + 1, GRADE + 10, C + 3, px0 + 11, GRADE + 12, D - 3, quoin);
  }

  // 2. Sweeping Arched Timber-and-Stone Covered Bridge Deck & Under-Arch Ribbing (x = 58..166)
  const spanHalf = 54; // 112 - 58
  for (let x = 58; x <= 166; x += 1) {
    const t = (x - MID) / spanHalf; // -1..1
    const archRise = Math.round(10 * (1 - t * t)); // Gentle walkable crown arch (+10 cells = 0.625m rise)
    const deckY = GRADE + 6 + archRise;
    const soffitY = GRADE - 1 + Math.round(12 * (1 - t * t));

    // Walkable timber bridge deck & stone-trimmed side fascia (z = C+4 .. D-4)
    g.box(x, deckY - 2, C + 6, x, deckY, D - 6, plank);
    g.box(x, soffitY, C + 4, x, deckY, C + 6, oak);
    g.box(x, soffitY, D - 6, x, deckY, D - 4, oak);

    // Openwork leaf-patterned timber balustrade along both front (D-5) & rear (C+5) edges
    g.box(x, deckY + 12, C + 4, x, deckY + 14, C + 6, darkOak);
    g.box(x, deckY + 12, D - 6, x, deckY + 14, D - 4, darkOak);
    if (x % 4 === 0) {
      g.box(x, deckY + 1, C + 5, x, deckY + 12, C + 5, oak);
      g.box(x, deckY + 1, D - 5, x, deckY + 12, D - 5, oak);
    }
    if (x % 8 === 4) {
      // Sculpted leaf diamond openwork motif in balustrade
      g.box(x - 1, deckY + 5, C + 5, x + 1, deckY + 8, C + 5, darkOak);
      g.box(x - 1, deckY + 5, D - 5, x + 1, deckY + 8, D - 5, darkOak);
    }

    // Arched verdigris-copper covered bridge canopy roof curving gracefully over the span
    const roofBase = PLATE - 6 + Math.round(8 * (1 - t * t));
    for (let dz = -28; dz <= 28; dz += 1) {
      const z = MID_Z + dz;
      const slope = Math.round(18 * (1 - Math.abs(dz) / 28));
      const ry = roofBase + slope;
      g.set(x, ry, z, copperRoof(x, ry, z));
      g.set(x, ry + 1, z, copperRoof(x, ry + 1, z));
    }
    // Eave timber purlin beams along front & rear bridge sides
    g.box(x, roofBase - 2, C + 3, x, roofBase + 1, C + 7, darkOak);
    g.box(x, roofBase - 2, D - 7, x, roofBase + 1, D - 3, darkOak);
  }

  // 3. Rhythmic Heavy Timber Portal Columns, Corbel Braces, Glazed Clerestory Windows & Lantern Garlands
  const bayCols = [68, 90, 112, 134, 156];
  for (const bx of bayCols) {
    const t = (bx - MID) / spanHalf;
    const deckY = GRADE + 6 + Math.round(10 * (1 - t * t));
    const roofBase = PLATE - 6 + Math.round(8 * (1 - t * t));

    for (const pz of [C + 5, D - 5]) {
      const outDir = pz > MID_Z ? 1 : -1;
      // Heavy timber gallery post from deck to roof purlin
      g.box(bx - 2, deckY + 1, pz - 1, bx + 2, roofBase, pz + 1, darkOak);
      // Curved diagonal timber knee-braces (牛腿木撑)
      strand(g, [[bx, roofBase - 14, pz], [bx - 8, roofBase - 2, pz]], oak, 1.3);
      strand(g, [[bx, roofBase - 14, pz], [bx + 8, roofBase - 2, pz]], oak, 1.3);
      // Projecting timber lantern arm & hanging glass-caged warm lantern
      g.box(bx - 1, roofBase - 4, pz + outDir, bx + 1, roofBase - 3, pz + outDir * 6, darkOak);
      addGlassLantern(g, null, bx, roofBase - 15, pz + outDir * 5, brass, lamp);
      // Cascading emerald vine tendrils wrapping upper timber column
      g.box(bx - 3, roofBase - 12, pz + outDir, bx + 3, roofBase - 1, pz + outDir * 2, foliage);
    }
    // Overhead transverse timber arch tie-beam uniting Front & Rear posts
    g.box(bx - 1, roofBase - 3, C + 6, bx + 1, roofBase, D - 6, darkOak);
  }

  // 4. Glazed Clerestory Transom Panels along Front & Rear of the 4 Bridge Bays (8 bays x 1 = 8 glassPanes + 4 lantern = 12 -> total 16 glassPanes!)
  const bayCenters = [79, 101, 123, 145];
  for (const cx of bayCenters) {
    const t = (cx - MID) / spanHalf;
    const roofBase = PLATE - 6 + Math.round(8 * (1 - t * t));
    const y0 = roofBase - 16;
    const h = 13;
    for (const pz of [C + 5, D - 5]) {
      const outDir = pz > MID_Z ? 1 : -1;
      // Timber transom frame & central mullion for real translucent bay glazing
      g.box(cx - 8, y0 - 1, pz - 1, cx + 8, y0, pz + 1, oak);
      g.box(cx, y0, pz, cx, y0 + h, pz, darkOak);
      glassSpecs.push({
        axis: 'z',
        cellX: cx + 0.5,
        cellY: y0 + h * 0.5,
        cellZ: pz + 0.5,
        wCells: 16,
        hCells: h,
        tint: 0x9fd0c4,
      });
      // Draped vine garland between posts
      strand(g, [[cx - 9, roofBase - 3, pz + outDir * 2], [cx, roofBase - 7, pz + outDir * 2], [cx + 9, roofBase - 3, pz + outDir * 2]], foliage, 1.2);
    }
    // Hanging warm glass lantern centered inside each bridge bay overhead
    addGlassLantern(g, glassSpecs, cx, roofBase - 14, MID_Z, brass, lamp);
  }

  // Brass ridge finial crest running along bridge roof spine
  g.box(58, PLATE + 18, MID_Z - 1, 166, PLATE + 21, MID_Z + 1, brass, 'forged_metal');
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = mapper.toX(MID + 0.5);
  const roomCz = mapper.toZ(MID_Z + 0.5);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);

  const windows = Object.freeze(
    glassSpecs.slice(0, 8).map((gs) => {
      const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
      const sgn = gs.cellZ < (C + D) * 0.5 ? -1 : 1;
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
    culture: 'wildbough',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'covered_bridge',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: +(roomCx - Math.max(0.2, roomHx - 0.8)).toFixed(4),
            z: roomCz,
            hx: 0.8,
            hz: +(16 * VS).toFixed(4),
          }),
          Object.freeze({
            x: +(roomCx + Math.max(0.2, roomHx - 0.8)).toFixed(4),
            z: roomCz,
            hx: 0.8,
            hz: +(16 * VS).toFixed(4),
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
    wall: makeAshlar(0x6d7368, 0x949c8e),
    plinth: makeAshlar(0x494f46, 0x62695e),
    quoin: makeAshlar(0x9ca396, 0xbac2b4),
    oak: makeTimber(0x6b4d34),
    darkOak: makeTimber(0x453020),
    plank: makeTimber(0x7d5c3f),
    copperRoof: makeCopperTile(0x347a6c),
    brass: makeMetal(0xc9a148),
    foliage: makeFoliage(0x2d5e35, 0x47824a),
    lamp: () => 0xffdd8c,
  };

  const glassSpecs = [];
  buildBridgeheadPavilions(g, pal, glassSpecs);
  buildArchedCanopySpan(g, pal, glassSpecs);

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
        opacity: 0.34,
      })
    )
  );

  // 4 hanging woodland heraldic banners (2 front + 2 rear on bridgehead inner piers)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(54), mapper.toY(PLATE - 24), mapper.toZ(D + 8.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x2d6e4e,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.1,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(170), mapper.toY(PLATE - 24), mapper.toZ(D + 8.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0x2d6e4e,
      pin: 'top',
      amplitude: 0.13,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(54), mapper.toY(PLATE - 24), mapper.toZ(C - 8.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xb88b32,
      pin: 'top',
      amplitude: 0.13,
      phase: 0.7,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(170), mapper.toY(PLATE - 24), mapper.toZ(C - 8.5)]),
      size: Object.freeze([0.85, 2.3]),
      tint: 0xb88b32,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":3.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":2.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":3.1563},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.1306,"y":0.9,"z":0.4112},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1306,"y":0.9,"z":-0.2888},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1306,"y":0.9,"z":0.4112},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3191,"y":0,"z":0.2669},"yaw":3.1416},"contactLocal":{"position":{"x":1.3191,"y":0,"z":-0.4331},"yaw":3.1416},"exitLocal":{"position":{"x":1.3191,"y":0,"z":0.2669},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,2.2563]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.1306,0.9,-0.2888]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3191,0,-0.4331],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.3626,9.1125,5.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.6733,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2914,"z":0,"hx":2.4824,"hz":1.8288,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.5224,"z":0,"hx":2.2514,"hz":1.8288,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0502,0,0],[1.3967,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2914,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.5224,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.6733,"z":0,"hx":2.1005,"hz":1.8288,"floorY":0,"ceiling":3.25},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.1404,"z":0,"hx":2.6334,"hz":1.8288,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.623,0,0],[0.8237,0,0]]}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.6733,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.1404,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
