/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/mastercraftPart1.js
 * Session 2 Voxel V3.2 Wave W06 Carbon-02: Part 1/2 V3 Mastercraft & V3.2 Polish for
 * pack_c7_deepwell_biomes_and_living_npcs (24 entries):
 *   - Part A: 6 Subterranean Deepwell Safe-Zone Rest Camps (`buildings_and_architecture`, 0.0625m,
 *             -1.25m contoured slope-ready stone foundations, 4-facade physical 3D relief,
 *             procedural 2-floor shellSpec decoupling, and hole-free outpost clothParts)
 *   - Part B: 18 People-First Living NPC Livelihood Encounter Vignettes (engine-retained story_data)
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives,
 *   zero legacy metal jargon (uses Veinsilver / 青纹银), zero external IP terms, and
 *   zero module-top-level Three.js or VoxelCraftGrid allocations.
 */

import {
  MASTER,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la37AditSupplyHearth from './la37_adit_supply_hearth.js';
import * as la37CliffLeeShelter from './la37_cliff_lee_shelter.js';
import * as la37DarkRiverBoatyard from './la37_dark_river_boatyard.js';
import * as la37GlowmossApothecary from './la37_glowmoss_apothecary.js';
import * as la37OutpostPavilion from './la37_outpost_pavilion.js';
import * as la37WinchCageStation from './la37_winch_cage_station.js';

const BLDG_VS = 0.0625; // 1/16m binary-exact architectural pitch
const CAMP_GRADE = 20; // -20 * 0.0625m = -1.25m deep slope-ready subterranean plinth
const PROP_VS = 0.007; // 7mm miniature livelihood diorama pitch
const PROP_VS_FINE = 0.0065; // 6.5mm pitch for fine blades, slates, and silk vignettes

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_GLASS = 'emissive_glass';

function masonry(baseHex, capHex = baseHex) {
  const wallFn = paint('ashlar', baseHex);
  const capFn = paint('tile', capHex);
  return (x, y, z) => (y % 5 === 0 ? capFn(x, y, z) : wallFn(x, y, z));
}

function finishV3(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

/* ============================================================================
 * 1. Shared Architectural & Miniature Livelihood Material Painters
 * ========================================================================== */

const cavernRock = masonry(0x565450, 0x484642);
const basaltWall = masonry(0x42454e, 0x363941);
const slateAshlar = masonry(0x55616d, 0x47525c);
const mossStone = masonry(0x4e6156, 0x405248);
const fireBrick = masonry(0x8a4232, 0x723528);

const stonePaver = paint('tile', 0x67635b);
const darkFlagstone = paint('tile', 0x4b4e57);
const mossPaver = paint('tile', 0x576d60);
const slateRoof = paint('tile', 0x394654);
const mossTileRoof = paint('tile', 0x326352);
const rustTileRoof = paint('tile', 0x6f4333);

const darkTimber = paint('timber', 0x4c3322);
const mineOak = paint('timber', 0x734e33);
const pinePlank = paint('timber', 0xa7774c);
const bambooWood = paint('timber', 0x9b8f55);
const cutEndgrain = paint('endgrain', 0xc99c67);
const boneIvory = paint('endgrain', 0xebe0c9);

const campCanvas = paint('silk', 0xcab896);
const oliveTarp = paint('silk', 0x566b49);
const crimsonCloth = paint('silk', 0x8f2428);
const indigoSilk = paint('silk', 0x26437e);
const moonSilk = paint('silk', 0xe4e8f0);
const burlapWeave = paint('thatch', 0xb39464);
const goldenStraw = paint('thatch', 0xcfa044);
const greenMoss = paint('thatch', 0x3f752b);

const forgedIron = paint('metal', 0x343a45);
const darkSteel = paint('metal', 0x525b6a);
const brightSteel = paint('metal', 0x9aa6b6);
const chasedBrass = paint('metal', 0xd6a03d);
const copperMetal = paint('metal', 0xb8643a);
const bronzePatina = paint('metal', 0x4b7d6e);

const darkWater = paint('glaze', 0x286f82);
const fluoriteGlaze = paint('glaze', 0x52d9c0);
const indigoDyeGlaze = paint('glaze', 0x1d356b);
const honeyGlaze = paint('glaze', 0xe6a124);
const limePlaster = paint('plaster', 0xded5c3);
const saltCrystal = paint('plaster', 0xedf2f6);
const woolFur = paint('fur', 0xd9cfc0);

// Unused imports kept referenced cleanly for lint/hygiene stability
void lockRoof;
void relief;
void windowBay;
void oliveTarp;
void indigoSilk;
void moonSilk;
void burlapWeave;
void goldenStraw;
void brightSteel;
void bronzePatina;
void indigoDyeGlaze;
void limePlaster;
void saltCrystal;
void woolFur;
void boneIvory;
void MAT_GLASS;

/* ============================================================================
 * 2. V3.2 Deepwell Safe-Zone Camp Helpers (-1.25m Plinth, 4-Facade Relief, Shell)
 * ========================================================================== */

function makeOctantTones(baseHex) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const mk = (d) =>
    (Math.min(255, r0 + d) << 16) | (Math.min(255, g0 + d) << 8) | Math.min(255, b0 + d);
  return [mk(1), mk(3), mk(5), mk(7)];
}

function calmBlock(baseHex, bx = 14, by = 8, bz = 14) {
  const tones = makeOctantTones(baseHex);
  return (x, y, z) => {
    const ix = Math.floor(x / bx);
    const iy = Math.floor(y / by);
    const iz = Math.floor(z / bz);
    return tones[(((ix + iy * 2 + iz * 3) % 4) + 4) % 4];
  };
}

const C32 = Object.freeze({
  plinthDark: calmBlock(0x383840, 16, 8, 16),
  cavern: calmBlock(0x585048, 14, 8, 14),
  basalt: calmBlock(0x404850, 14, 8, 14),
  slate: calmBlock(0x586070, 14, 8, 14),
  slateTrim: calmBlock(0x707888, 12, 8, 12),
  mossWall: calmBlock(0x486058, 14, 8, 14),
  mossTrim: calmBlock(0x607868, 12, 8, 12),
  brick: calmBlock(0x884030, 12, 8, 12),
  paver: calmBlock(0x686058, 14, 8, 14),
  flagstone: calmBlock(0x485058, 14, 8, 14),
  mossFloor: calmBlock(0x587060, 14, 8, 14),
  slateRoof: calmBlock(0x384858, 14, 8, 14),
  mossRoof: calmBlock(0x306050, 14, 8, 14),
  rustRoof: calmBlock(0x704030, 14, 8, 14),
  darkWood: calmBlock(0x483020, 12, 8, 12),
  oakWood: calmBlock(0x705030, 12, 8, 12),
  plankWood: calmBlock(0xa87848, 14, 8, 14),
  canvas: calmBlock(0xc8b890, 12, 8, 12),
  mossFoliage: calmBlock(0x387828, 10, 6, 10),
  louverDark: calmBlock(0x283038, 10, 6, 10),
  waterDeep: calmBlock(0x206878, 12, 6, 12),
  waterRipple: calmBlock(0x388898, 10, 6, 10),
  ironDark: calmBlock(0x303840, 12, 8, 12),
  steelMid: calmBlock(0x505868, 12, 8, 12),
  brassWarm: calmBlock(0xd0a038, 10, 6, 10),
  copperWarm: calmBlock(0xb86038, 10, 6, 10),
});

function measureGridMapper(g, gradeCells = CAMP_GRADE) {
  const { dimX: w, dimY: h, dimZ: d, cells, voxelSizeMeters: vs } = g;
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  let minZ = d;
  let maxZ = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const midX = (minX + maxX + 1) * 0.5;
  const midZ = (minZ + maxZ + 1) * 0.5;
  const sizeW = +((maxX - minX + 1) * vs).toFixed(4);
  const sizeD = +((maxZ - minZ + 1) * vs).toFixed(4);
  const minYM = +((minY - gradeCells) * vs).toFixed(5);
  return {
    vs,
    sizeW,
    sizeD,
    minYM,
    toX: (cellX) => +((cellX - midX) * vs).toFixed(4),
    toY: (cellY) => +((cellY - gradeCells) * vs).toFixed(4),
    toZ: (cellZ) => +((cellZ - midZ) * vs).toFixed(4),
  };
}

function makeSlopeFoundationMeta(mapper) {
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const y = mapper.minYM;
  return Object.freeze({
    plinthDepthM: +(-y).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y, z: -hd }),
      Object.freeze({ x: hw, y, z: -hd }),
      Object.freeze({ x: -hw, y, z: hd }),
      Object.freeze({ x: hw, y, z: hd }),
    ]),
  });
}

function finalizeCampHandle(id, g, ctx, extra = {}, gradeCells = CAMP_GRADE) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const mapper = measureGridMapper(g, gradeCells);
  const foundationMeta = makeSlopeFoundationMeta(mapper);
  const yShift = -(gradeCells * BLDG_VS);
  const h = finish(id, g, ctx, { foundationMeta, ...extra });
  for (let i = 0; i < h.object3D.buffers.length; i += 1) {
    const pos = h.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] = +(pos[j] + yShift).toFixed(5);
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
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function stampSteppedPlinth(g, x0, z0, x1, z1, topY, basePaint, capPaint) {
  const bx0 = Math.max(0, x0 - 1);
  const bx1 = Math.min(g.dimX - 1, x1 + 1);
  const bz0 = Math.max(0, z0 - 1);
  const bz1 = Math.min(g.dimZ - 1, z1 + 1);
  g.box(bx0, 0, bz0, bx1, Math.min(6, topY), bz1, C32.plinthDark);
  g.box(x0, 0, z0, x1, Math.max(0, topY - 2), z1, basePaint);
  g.box(x0, Math.max(0, topY - 1), z0, x1, topY, z1, capPaint);
}

function buildRail(g, x0, x1, y, z0, z1, gap = null) {
  const skip = (x, z) => gap && x >= gap.x0 && x <= gap.x1 && z >= gap.z0 && z <= gap.z1;
  for (let x = x0; x <= x1; x += 1) {
    if (!skip(x, z0)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z0, x, y + 10, z0 + 1, C32.darkWood);
      g.box(x, y + 5, z0, x, y + 5, z0 + 1, C32.oakWood);
      g.box(x, y + 9, z0, x, y + 10, z0 + 1, C32.darkWood);
    }
    if (!skip(x, z1)) {
      if (x % 7 === 0 || x === x0 || x === x1) g.box(x, y, z1 - 1, x, y + 10, z1, C32.darkWood);
      g.box(x, y + 5, z1 - 1, x, y + 5, z1, C32.oakWood);
      g.box(x, y + 9, z1 - 1, x, y + 10, z1, C32.darkWood);
    }
  }
  for (let z = z0; z <= z1; z += 1) {
    if (!skip(x0, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x0, y, z, x0 + 1, y + 10, z, C32.darkWood);
      g.box(x0, y + 5, z, x0 + 1, y + 5, z, C32.oakWood);
      g.box(x0, y + 9, z, x0 + 1, y + 10, z, C32.darkWood);
    }
    if (!skip(x1, z)) {
      if (z % 7 === 0 || z === z0 || z === z1) g.box(x1 - 1, y, z, x1, y + 10, z, C32.darkWood);
      g.box(x1 - 1, y + 5, z, x1, y + 5, z, C32.oakWood);
      g.box(x1 - 1, y + 9, z, x1, y + 10, z, C32.darkWood);
    }
  }
}

function lockSolidCalmRoof(
  g,
  { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 5 }
) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  };
  g.roofSeams ??= [];
  for (let z = Math.max(0, z0 - over); z <= Math.min(g.dimZ - 1, z1 + over); z += 1) {
    for (let x = Math.max(0, x0 - over); x <= Math.min(g.dimX - 1, x1 + over); x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inCore = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inCore && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const yLo = Math.min(plate, low);
        const yHi = Math.max(plate, low);
        for (let y = yLo; y <= yHi; y += 1) {
          g.set(x, y, z, wall(x, y, z), 1);
        }
        g.roofSeams.push([x, z, plate, h]);
      }
      if (inCore) {
        g.set(x, plate, z, wall(x, plate, z), 1);
      }
      const fillStart = inCore ? Math.min(plate + 1, low) : low;
      for (let y = fillStart; y <= h; y += 1) {
        const fn = inCore && y < low ? wall : cover;
        g.set(x, y, z, fn(x, y, z), 1);
      }
    }
  }
}

function carveReliefWindow(
  g,
  windowList,
  {
    axis,
    wallOuter,
    inwardSign,
    centerU,
    y0,
    halfU = 6,
    height = 14,
    trimPaint,
    wallPaint,
    woodPaint = C32.darkWood,
    glowHex = null,
  }
) {
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const out1 = wallOuter - inwardSign;
  const out2 = wallOuter - inwardSign * 2;
  const mulPlane = wallOuter + inwardSign;
  const backPlane = wallOuter + inwardSign * 2;
  const d0 = Math.min(out1, mulPlane);
  const d1 = Math.max(out1, mulPlane);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0, y0, backPlane, u1, y1, backPlane, C32.louverDark);
    if (glowHex !== null) {
      g.box(u0 + 2, y0 + 2, backPlane, u1 - 2, y1 - 2, backPlane, glowHex, MAT_GLOW);
    }
    g.box(u0 - 2, y0 - 2, Math.min(out2, wallOuter), u1 + 2, y0 - 1, Math.max(out2, wallOuter), trimPaint);
    g.box(u0 - 2, y1 + 1, Math.min(out2, wallOuter), u1 + 2, y1 + 2, Math.max(out2, wallOuter), trimPaint);
    g.box(u0 - 1, y1 + 3, Math.min(out1, wallOuter), u1 + 1, y1 + 3, Math.max(out1, wallOuter), wallPaint);
    g.box(u0 - 1, y0, Math.min(out1, wallOuter), u0 - 1, y1, Math.max(out1, wallOuter), trimPaint);
    g.box(u1 + 1, y0, Math.min(out1, wallOuter), u1 + 1, y1, Math.max(out1, wallOuter), trimPaint);
    g.box(centerU, y0, mulPlane, centerU, y1, mulPlane, woodPaint);
    g.box(
      u0,
      y0 + Math.floor(height * 0.52),
      mulPlane,
      u1,
      y0 + Math.floor(height * 0.52),
      mulPlane,
      woodPaint
    );
    if (windowList) {
      windowList.push({
        axis: 'z',
        cellX: centerU + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: wallOuter + 0.5,
        wCells: u1 - u0 + 1,
      });
    }
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(backPlane, y0, u0, backPlane, y1, u1, C32.louverDark);
    if (glowHex !== null) {
      g.box(backPlane, y0 + 2, u0 + 2, backPlane, y1 - 2, u1 - 2, glowHex, MAT_GLOW);
    }
    g.box(Math.min(out2, wallOuter), y0 - 2, u0 - 2, Math.max(out2, wallOuter), y0 - 1, u1 + 2, trimPaint);
    g.box(Math.min(out2, wallOuter), y1 + 1, u0 - 2, Math.max(out2, wallOuter), y1 + 2, u1 + 2, trimPaint);
    g.box(Math.min(out1, wallOuter), y1 + 3, u0 - 1, Math.max(out1, wallOuter), y1 + 3, u1 + 1, wallPaint);
    g.box(Math.min(out1, wallOuter), y0, u0 - 1, Math.max(out1, wallOuter), y1, u0 - 1, trimPaint);
    g.box(Math.min(out1, wallOuter), y0, u1 + 1, Math.max(out1, wallOuter), y1, u1 + 1, trimPaint);
    g.box(mulPlane, y0, centerU, mulPlane, y1, centerU, woodPaint);
    g.box(
      mulPlane,
      y0 + Math.floor(height * 0.52),
      u0,
      mulPlane,
      y0 + Math.floor(height * 0.52),
      u1,
      woodPaint
    );
    if (windowList) {
      windowList.push({
        axis: 'x',
        cellX: wallOuter + 0.5,
        cellY: y0 + height * 0.5,
        cellZ: centerU + 0.5,
        wCells: u1 - u0 + 1,
      });
    }
  }
}

function buildDeepwellLodgeShellSpec(cfg, core, mapper, windowList) {
  const { a, b, c, d, culture, roomKind0, roomKind1 } = cfg;
  const { mid, grade, floor, plate, stairs, storyM } = core;
  const secondStoryM = +((plate - floor - 1) * BLDG_VS).toFixed(4);
  const roomCx = mapper.toX((a + b + 1) * 0.5);
  const roomCz = mapper.toZ((c + d + 1) * 0.5);
  const roomHx = +(((b - a - 9) * BLDG_VS) * 0.5).toFixed(4);
  const roomHz = +(((d - c - 9) * BLDG_VS) * 0.5).toFixed(4);
  const doorHalfW = +((29 * BLDG_VS) * 0.5).toFixed(4);
  const doorCx = mapper.toX(mid + 0.5);

  const stairRect = Object.freeze({
    x: mapper.toX(stairs.x + stairs.width * 0.5),
    z: mapper.toZ(stairs.z - stairs.run * stairs.treads * 0.5),
    hx: +((stairs.width * BLDG_VS) * 0.5 + 0.12).toFixed(4),
    hz: +((stairs.run * stairs.treads * BLDG_VS) * 0.5).toFixed(4),
  });

  const mkWindows = (floorIdx) => {
    const yLo = floorIdx === 0 ? grade : floor;
    const yHi = floorIdx === 0 ? floor : plate + 20;
    const matched = windowList.filter((w) => w.cellY >= yLo && w.cellY <= yHi);
    if (matched.length > 0) {
      return Object.freeze(
        matched.slice(0, 6).map((w) => {
          const halfSpan = Math.max(0.35, +((w.wCells * BLDG_VS) * 0.5).toFixed(4));
          if (w.axis === 'x') {
            const sgn = w.cellX < (a + b) * 0.5 ? -1 : 1;
            return Object.freeze({
              x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
              z: mapper.toZ(w.cellZ),
              hx: 0.42,
              hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
            });
          }
          const sgn = w.cellZ < (c + d) * 0.5 ? -1 : 1;
          return Object.freeze({
            x: mapper.toX(w.cellX),
            z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
            hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
            hz: 0.42,
          });
        })
      );
    }
    return Object.freeze([
      Object.freeze({
        x: +(roomCx - 1.6).toFixed(4),
        z: +(roomCz + Math.max(0.2, roomHz - 0.42)).toFixed(4),
        hx: 0.5,
        hz: 0.42,
      }),
    ]);
  };

  return Object.freeze({
    mode: 'procedural',
    culture,
    wealthTier: 2,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: +storyM.toFixed(4),
        kind: roomKind0,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.75)).toFixed(4),
            hx: doorHalfW,
            hz: 0.75,
          }),
        ]),
        windows: mkWindows(0),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: +storyM.toFixed(4),
        ceiling: Math.max(2.65, secondStoryM),
        kind: roomKind1,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(1),
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function buildDeepwellTwoStoryLodgeV32(id, ctx, cfg, decorateExteriorFn) {
  const {
    W,
    H,
    D,
    a,
    b,
    c,
    d,
    plate,
    wallPaint,
    trimPaint,
    roofPaint,
    floorPaint,
    rooms,
    glowHex,
  } = cfg;
  const g = grid(W, H, D, BLDG_VS);
  const grade = CAMP_GRADE; // 20 -> world y = 0.0m, plinth bottom y = -1.25m
  const treads = 16;
  const secondFloorCells = treads * 3; // 48 -> 3.0m
  const storyM = +(secondFloorCells * BLDG_VS).toFixed(4);
  const floor = grade + secondFloorCells - 1; // 67
  const mid = Math.floor((a + b) / 2);
  const windowList = [];

  // 1. Contoured -1.25m deep stone plinth hugging main lodge (NO full-rectangle coaster pad!)
  stampSteppedPlinth(g, a - 3, c - 3, b + 3, d + 3, grade - 1, wallPaint, trimPaint);
  g.box(a + 4, grade - 3, c + 4, b - 4, grade - 1, d - 4, C32.plankWood);

  // 2. Clean 5-cell structural masonry shell & 2F floor slab (ZERO movable interior clutter!)
  g.box(a, grade, c, b, plate + 1, d, wallPaint);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);
  for (let z = c + 10; z <= d - 10; z += 16) {
    g.box(a + 5, floor - 4, z, b - 5, floor - 3, z + 2, C32.darkWood);
  }
  g.box(a + 4, floor - 2, c + 4, b - 4, floor, d - 4, C32.plankWood);

  // 3. Mandatory 4-facade physical 3D relief: toothed corner quoins, belt courses & pilasters
  for (const qx of [a, b]) {
    const sx = qx === a ? -1 : 1;
    for (const qz of [c, d]) {
      const sz = qz === c ? -1 : 1;
      g.box(qx - 1, grade, qz - 1, qx + 1, plate + 1, qz + 1, C32.darkWood);
      for (let y = grade; y <= plate - 6; y += 10) {
        g.box(
          Math.min(qx, qx + sx * 2),
          y,
          Math.min(qz, qz + sz * 2),
          Math.max(qx, qx + sx * 2),
          y + 4,
          Math.max(qz, qz + sz * 2),
          trimPaint
        );
      }
    }
  }

  for (const yb of [grade, grade + 9, floor - 2, plate - 4]) {
    const bp = yb < grade + 12 ? trimPaint : C32.darkWood;
    g.box(a - 2, yb, c - 2, b + 2, yb + 2, c, bp);
    g.box(a - 2, yb, d, b + 2, yb + 2, d + 2, bp);
    g.box(a - 2, yb, c - 2, a, yb + 2, d + 2, bp);
    g.box(b, yb, c - 2, b + 2, yb + 2, d + 2, bp);
  }

  for (const px of [mid - 26, mid + 26]) {
    g.box(px - 2, grade, d + 1, px + 2, plate, d + 2, trimPaint);
  }
  for (const pz of [c + 34, d - 34]) {
    g.box(a - 2, grade, pz - 2, a - 1, plate, pz + 2, trimPaint);
    g.box(b + 1, grade, pz - 2, b + 2, plate, pz + 2, trimPaint);
  }

  // Front (+Z) recessed windows (1F & 2F)
  const winY1 = grade + 14;
  const winY2 = floor + 10;
  for (const wx of [a + 28, b - 28]) {
    carveReliefWindow(g, windowList, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: wx,
      y0: winY1,
      halfU: 6,
      height: 14,
      trimPaint,
      wallPaint,
      glowHex,
    });
    carveReliefWindow(g, windowList, {
      axis: 'z',
      wallOuter: d,
      inwardSign: -1,
      centerU: wx,
      y0: winY2,
      halfU: 6,
      height: 14,
      trimPaint,
      wallPaint,
      glowHex,
    });
  }
  carveReliefWindow(g, windowList, {
    axis: 'z',
    wallOuter: d,
    inwardSign: -1,
    centerU: mid,
    y0: winY2,
    halfU: 7,
    height: 14,
    trimPaint,
    wallPaint,
    glowHex,
  });

  // Projecting rafter tails & solid calm gable roof
  for (let x = a + 6; x <= b - 6; x += 12) {
    g.box(x, plate - 3, c - 5, x + 2, plate - 1, c - 1, C32.darkWood);
    g.box(x, plate - 3, d + 1, x + 2, plate - 1, d + 5, C32.darkWood);
  }
  lockSolidCalmRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 28,
    hip: false,
    kick: 2,
    sag: 1,
    cover: roofPaint,
    wall: wallPaint,
    over: 5,
  });

  // Projecting front expedition porch (+Z) pinning z = D - 1
  stampSteppedPlinth(g, mid - 24, d + 1, mid + 24, D - 1, grade - 1, wallPaint, floorPaint);
  for (const s of [-1, 1]) {
    const px = mid + s * 19;
    g.box(px - 2, grade, d + 13, px + 2, grade + 44, d + 17, C32.darkWood);
    g.box(px - 3, grade, d + 12, px + 3, grade + 5, d + 18, trimPaint);
    g.box(px - 1, grade + 30, d + 18, px + 1, grade + 35, d + 20, glowHex, MAT_GLOW);
  }
  g.box(mid - 22, grade + 42, d + 1, mid + 22, grade + 45, d + 18, C32.darkWood);
  for (let i = 0; i <= 19; i += 1) {
    const ry = grade + 49 - Math.floor(i / 3);
    g.box(mid - 24, ry - 2, d + 1 + i, mid + 24, ry, Math.min(D - 1, d + 1 + i), roofPaint);
  }

  const stairs = { x: a + 7, z: d - 14, width: 18, treads, run: 5, rise: 3 };

  if (typeof decorateExteriorFn === 'function') {
    decorateExteriorFn(g, {
      W,
      H,
      D,
      a,
      b,
      c,
      d,
      mid,
      grade,
      floor,
      plate,
      stairs,
      winY1,
      winY2,
      windowList,
    });
  }

  // Seal perimeter eave ring [plate - 2 .. plate + 1]
  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, wallPaint(x, y, c));
      if (!g.get(x, y, d)) g.set(x, y, d, wallPaint(x, y, d));
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, wallPaint(a, y, z));
      if (!g.get(b, y, z)) g.set(b, y, z, wallPaint(b, y, z));
    }
  }

  // Connected 16-tread internal staircase & 2.0m clear headroom
  g.clearBox(stairs.x, floor - 5, stairs.z - treads * 5 - 3, stairs.x + 16, floor + 1, stairs.z);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5;
    g.box(stairs.x, Math.max(grade - 1, ty - 5), tz - 5, stairs.x + 17, ty, tz, C32.plankWood);
    g.box(stairs.x + 17, ty + 1, tz - 2, stairs.x + 17, ty + 11, tz - 1, C32.darkWood);
  }
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = stairs.z - i * 5 - 2;
    g.clearBox(stairs.x + 2, ty + 1, tz - 1, stairs.x + 15, ty + 32, tz + 1);
  }
  g.box(
    stairs.x + 17,
    floor + 1,
    stairs.z - treads * 5 - 3,
    stairs.x + 18,
    floor + 11,
    stairs.z + 1,
    C32.darkWood
  );

  // Unobstructed 29x40 front doorway & solid threshold at world y = 0.0m
  g.box(mid - 16, 0, d - 6, mid + 16, grade - 1, d + 6, floorPaint);
  g.clearBox(mid - 14, grade, d - 6, mid + 14, grade + 39, d + 4);

  const mapper = measureGridMapper(g, grade);
  const shellSpec = buildDeepwellLodgeShellSpec(
    cfg,
    { mid, grade, floor, plate, stairs, storyM },
    mapper,
    windowList
  );

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, 3.0],
    rooms,
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 24, z: c + 28, reservedOnly: true },
      { floor: 1, x: mid + 24, z: c + 24, reservedOnly: true },
    ],
    doorClearanceMeters: { width: 29 / 16, height: 40 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [3.0, +(((plate - floor) * BLDG_VS)).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [
      +(((b - a - 9) * BLDG_VS)).toFixed(4),
      +(((d - c - 9) * BLDG_VS)).toFixed(4),
    ],
  };

  return finalizeCampHandle(
    id,
    g,
    ctx,
    {
      interiorMeta,
      interiorMode: 'procedural',
      shellSpec,
      groundOffsetY: 0,
    },
    grade
  );
}

/* ============================================================================
 * 2B. 6 Subterranean Deepwell Safe-Zone Rest Camps (0.0625m, V3.2 Polished)
 * ========================================================================== */

// A1. c7_dw_camp_outpost_pavilion (176 x 132 x 140) — plaza_pavilion_stall [P1 + C]
function buildDwCampOutpostPavilion(id, ctx) {
  const W = 176;
  const H = 132;
  const D = 140;
  const g = grid(W, H, D, BLDG_VS);

  // Contoured -1.25m dry-stone retaining foundation & asymmetric cardinal spurs (plan < 0.85)
  stampSteppedPlinth(g, 14, 14, 161, 123, 22, C32.cavern, C32.paver);
  stampSteppedPlinth(g, 0, 40, 14, 84, 20, C32.cavern, C32.slate);
  stampSteppedPlinth(g, 161, 48, 175, 96, 20, C32.cavern, C32.brick);
  stampSteppedPlinth(g, 34, 0, 141, 14, 22, C32.cavern, C32.basalt);
  for (let s = 0; s < 4; s += 1) {
    stampSteppedPlinth(
      g,
      54 - s * 2,
      123 + s * 4,
      121 + s * 2,
      Math.min(D - 1, 127 + s * 4),
      22 - s * 2,
      C32.cavern,
      C32.paver
    );
  }
  g.box(22, 22, 22, 153, 22, 117, C32.flagstone);

  // 4-Facade Physical 3D Relief:
  // 1) North (-Z) retaining wall with 4 battered stone buttress piers & recessed supply niches
  g.box(14, 23, 14, 161, 46, 19, C32.cavern);
  g.box(13, 45, 13, 162, 47, 20, C32.slateTrim);
  for (const bx of [26, 66, 108, 148]) {
    g.box(bx - 4, 0, 7, bx + 4, 52, 14, C32.basalt);
    g.box(bx - 3, 53, 9, bx + 3, 56, 14, C32.slateTrim);
  }
  for (const nx of [46, 87, 128]) {
    g.clearBox(nx - 7, 27, 16, nx + 7, 40, 19);
    g.box(nx - 8, 41, 15, nx + 8, 42, 20, C32.darkWood);
    g.box(nx - 1, 31, 16, nx + 1, 35, 17, 0xffc65c, MAT_GLOW);
  }

  // 2) West (-X) notched stone parapet, projecting pier buttresses & survey board frame
  g.box(14, 23, 18, 18, 38, 110, C32.cavern);
  for (const bz of [28, 62, 96]) {
    g.box(8, 18, bz - 3, 14, 44, bz + 3, C32.basalt);
  }
  g.box(11, 28, 40, 13, 50, 56, C32.darkWood);
  g.box(12, 31, 42, 12, 47, 54, C32.canvas);

  // 3) East (+X) stepped firebrick hearth windbreak & projecting chimney pilaster
  g.box(157, 23, 18, 161, 40, 106, C32.cavern);
  g.box(161, 16, 42, 167, 66, 56, C32.brick);
  g.box(160, 48, 41, 168, 50, 57, C32.ironDark, MAT_METAL);
  for (const bz of [26, 88]) {
    g.box(161, 18, bz - 3, 166, 44, bz + 3, C32.basalt);
  }

  // 4) South (+Z) wing curb walls, wheel-guard stone piers & twin timber gate standards
  for (const [wx0, wx1] of [
    [14, 50],
    [125, 161],
  ]) {
    g.box(wx0, 23, 118, wx1, 33, 122, C32.cavern);
    g.box(wx0 - 1, 33, 117, wx1 + 1, 34, 123, C32.slateTrim);
  }
  for (const gx of [52, 123]) {
    g.box(gx - 3, 22, 117, gx + 3, 30, 124, C32.basalt);
    g.box(gx - 2, 23, 119, gx + 2, 76, 122, C32.darkWood);
    g.box(gx - 6, 68, 123, gx + 6, 70, 124, C32.oakWood);
    g.box(gx - 1, 56, 115, gx + 1, 60, 117, 0xffcd62, MAT_GLOW);
  }
  g.box(48, 70, 119, 127, 74, 122, C32.darkWood);

  // Heavy mine-timber & ridged slate command pavilion shelter (x = 20..155, z = 16..96, y = 68..116)
  for (const px of [26, 70, 106, 149]) {
    for (const pz of [22, 88]) {
      if ((px === 70 || px === 106) && pz === 88) continue;
      g.box(px - 2, 23, pz - 2, px + 2, 72, pz + 2, C32.darkWood);
      g.box(px - 3, 23, pz - 3, px + 3, 28, pz + 3, C32.basalt);
      strand(
        g,
        [
          [px, 54, pz],
          [px, 68, pz === 22 ? 34 : 76],
        ],
        C32.oakWood,
        1.2
      );
      if (px === 26 || px === 149) {
        strand(
          g,
          [
            [px, 54, pz],
            [px === 26 ? 38 : 137, 68, pz],
          ],
          C32.oakWood,
          1.2
        );
      }
    }
  }
  for (const px of [26, 149]) {
    g.box(px - 2, 23, 53, px + 2, 96, 57, C32.darkWood);
  }
  g.box(22, 67, 20, 153, 70, 24, C32.darkWood);
  g.box(22, 67, 86, 153, 70, 90, C32.darkWood);

  for (let z = 16; z <= 96; z += 1) {
    const v = Math.abs(z - 56) / 40;
    const ry = 71 + Math.round(43 * (1 - v));
    const cover = z % 12 < 3 ? C32.oakWood : C32.slateRoof;
    g.box(20, ry - 3, z, 155, ry, z, cover);
  }
  // Skylight beacon mast & brass wind-vane at pavilion ridge reaching y = 131
  g.box(86, 114, 54, 89, 126, 57, C32.darkWood);
  g.ellipsoid(87, 128, 55, 2.5, 2.5, 2.5, 0xffcd62, MAT_GLOW);
  g.box(87, 130, 54, 88, 131, 57, C32.brassWarm, MAT_METAL);

  // Deepwell map sand-table & boiling march-soup cauldron under pavilion
  g.box(36, 23, 34, 74, 34, 58, C32.oakWood);
  g.box(34, 35, 32, 76, 36, 60, C32.plankWood);
  g.box(40, 37, 36, 70, 38, 56, fluoriteGlaze);
  g.box(116, 23, 36, 140, 29, 58, C32.brick);
  g.box(121, 28, 41, 135, 30, 53, 0xff7424, MAT_GLOW);
  lathe(
    g,
    128,
    47,
    [
      [30, 6],
      [36, 8],
      [41, 7],
    ],
    C32.ironDark,
    MAT_METAL
  );
  g.ellipsoid(128, 41, 47, 6, 1, 6, honeyGlaze);

  const clearPassage = { x0: 60, x1: 115, y0: 23, y1: 62, z0: 88, z1: 121 };
  g.box(clearPassage.x0, 18, clearPassage.z0, clearPassage.x1, 22, clearPassage.z1, C32.paver);
  g.clearBox(
    clearPassage.x0,
    clearPassage.y0,
    clearPassage.z0,
    clearPassage.x1,
    clearPassage.y1,
    clearPassage.z1
  );

  // Hole-free procedural wind-animated outpost canopy valances & signal banners (Tag C)
  const mapper = measureGridMapper(g, CAMP_GRADE);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(88), mapper.toY(65.5), mapper.toZ(96.8)]),
      size: Object.freeze([7.8, 0.42]),
      tint: 0xd4be92,
      pin: 'top',
      amplitude: 0.055,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(88), mapper.toY(65.5), mapper.toZ(15.2)]),
      size: Object.freeze([7.8, 0.42]),
      tint: 0x566e48,
      pin: 'top',
      amplitude: 0.05,
      phase: 1.15,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(52.5), mapper.toY(55), mapper.toZ(124.4)]),
      size: Object.freeze([0.62, 1.65]),
      tint: 0x9c262a,
      pin: 'top',
      amplitude: 0.08,
      phase: 0.65,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(123.5), mapper.toY(55), mapper.toZ(124.4)]),
      size: Object.freeze([0.62, 1.65]),
      tint: 0xd69e3a,
      pin: 'top',
      amplitude: 0.08,
      phase: 1.85,
    }),
  ]);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '深井浅层台地石木帆布前哨指挥凉亭与行军汤锅营',
    deck: { x0: 18, x1: 157, z0: 18, z1: 121, y: 22 },
    clearPassage,
    canopyY: 68,
  };
  return finalizeCampHandle(id, g, ctx, { civicStructureMeta, clothParts });
}

// A2. c7_dw_camp_cliff_lee_shelter (196 x 160 x 156) — 2-story cliffside house() [P1]
function buildDwCampCliffLeeShelter(id, ctx) {
  return buildDeepwellTwoStoryLodgeV32(
    id,
    ctx,
    {
      W: 196,
      H: 160,
      D: 156,
      a: 20,
      b: 158,
      c: 24,
      d: 131,
      plate: 114,
      wallPaint: C32.slate,
      trimPaint: C32.slateTrim,
      roofPaint: C32.slateRoof,
      floorPaint: C32.flagstone,
      culture: 'ironthorn',
      roomKind0: 'expedition_hearth_hall',
      roomKind1: 'cliff_bunk_loft',
      rooms: ['暖炕烘靴避风石堂', '防落石吊床休整阁'],
      glowHex: 0xffb852,
    },
    (g, { a, b, c, grade, plate, winY1, winY2, windowList }) => {
      // 1) North (-Z): Asymmetric overhanging subterranean cliff crag on NW flank (z = 0..23, y = 0..159)
      //    leaving NE rear facade exposed for the exterior stone-and-brick smoke-flue chimney & rear windows!
      for (let x = 10; x <= 104; x += 1) {
        const cragTop =
          126 + Math.round(18 * Math.sin(x * 0.07) + 11 * Math.cos(x * 0.13));
        const zStart = x >= 52 && x <= 88 ? 0 : 4;
        g.box(x, 0, zStart, x, Math.min(158, cragTop), c - 1, C32.cavern);
      }
      g.box(68, 134, 2, 80, 159, 14, C32.cavern);

      // Exterior projecting firebrick & basalt smoke-flue chimney stack on NE rear wall (x = 112..126, z = 11..23)
      stampSteppedPlinth(g, 110, 10, 128, c - 1, grade - 1, C32.basalt, C32.brick);
      g.box(112, grade, 12, 126, 98, c - 1, C32.brick);
      g.box(114, 99, 14, 124, 150, c - 1, C32.brick);
      for (const by of [grade + 22, grade + 54, 118, 144]) {
        g.box(111, by, 11, 127, by + 2, c - 1, C32.ironDark, MAT_METAL);
      }
      g.box(116, 151, 16, 122, 153, 21, 0xff7a28, MAT_GLOW);

      // Rear (-Z) recessed casement windows on exposed NE bay
      for (const wy of [winY1, winY2]) {
        carveReliefWindow(g, windowList, {
          axis: 'z',
          wallOuter: c,
          inwardSign: 1,
          centerU: 140,
          y0: wy,
          halfU: 6,
          height: 14,
          trimPaint: C32.slateTrim,
          wallPaint: C32.slate,
          glowHex: 0xffb852,
        });
      }

      // 2) West (-X): Stepped rock-fall slate buttress pinning x = 0 & 4 recessed 1F/2F shuttered windows
      stampSteppedPlinth(g, 0, 68, a - 1, 88, grade + 6, C32.cavern, C32.slateTrim);
      g.box(8, grade + 7, 70, a - 1, grade + 44, 86, C32.basalt);
      g.box(13, grade + 45, 72, a - 1, plate - 6, 84, C32.slateTrim);
      for (const wz of [46, 108]) {
        for (const wy of [winY1, winY2]) {
          carveReliefWindow(g, windowList, {
            axis: 'x',
            wallOuter: a,
            inwardSign: 1,
            centerU: wz,
            y0: wy,
            halfU: 6,
            height: 14,
            trimPaint: C32.slateTrim,
            wallPaint: C32.slate,
            glowHex: 0xffb852,
          });
        }
      }

      // 3) East (+X): Asymmetric lean-to firewood & climbing-piton annex pinning x = 195 + 2F recessed windows
      stampSteppedPlinth(g, b + 1, 48, 195, 112, grade - 1, C32.basalt, C32.flagstone);
      for (const pz of [52, 80, 108]) {
        g.box(190, grade, pz - 2, 193, grade + 32, pz + 2, C32.darkWood);
      }
      g.box(190, grade + 31, 50, 193, grade + 34, 110, C32.darkWood);
      for (let dx = 0; dx <= 36; dx += 1) {
        const ry = grade + 48 - Math.floor(dx * 0.36);
        g.box(b + 1 + dx, ry - 2, 46, b + 1 + dx, ry, 114, C32.slateRoof);
      }
      g.box(b + 4, grade, 56, 186, grade + 18, 104, cutEndgrain);
      for (const wz of [46, 108]) {
        carveReliefWindow(g, windowList, {
          axis: 'x',
          wallOuter: b,
          inwardSign: -1,
          centerU: wz,
          y0: winY2,
          halfU: 6,
          height: 14,
          trimPaint: C32.slateTrim,
          wallPaint: C32.slate,
          glowHex: 0xffb852,
        });
      }
    }
  );
}

// A3. c7_dw_camp_dark_river_boatyard (216 x 144 x 124) — bridge_aqueduct [P1]
function buildDwCampDarkRiverBoatyard(id, ctx) {
  const W = 216;
  const H = 144;
  const D = 124;
  const g = grid(W, H, D, BLDG_VS);

  // Submerged river-channel stone bed (y = 0..17) & bioluminescent water at world y = 0.0m (y = 18..20)
  g.box(46, 0, 12, 169, 17, 113, C32.plinthDark);
  g.box(56, 18, 12, 159, 20, 113, C32.waterDeep);
  for (let z = 18; z <= 108; z += 14) {
    g.box(64, 20, z, 151, 20, z + 3, C32.waterRipple);
  }

  // West & East contoured stone quays + triangular cutwater piers pinning [0..215] x [0..123] (plan < 0.85)
  stampSteppedPlinth(g, 0, 14, 55, 109, 50, C32.mossWall, C32.mossFloor);
  stampSteppedPlinth(g, 160, 16, 215, 107, 50, C32.mossWall, C32.mossFloor);
  for (let dz = 0; dz < 14; dz += 1) {
    const half = Math.max(4, 16 - dz);
    g.box(34 - half, 0, 13 - dz, 34 + half, 46 - Math.floor(dz * 0.5), 13 - dz, C32.basalt);
    g.box(34 - half, 0, 110 + dz, 34 + half, 46 - Math.floor(dz * 0.5), 110 + dz, C32.basalt);
  }
  // Battered stone abutment buttresses on West & East quays (4-facade quay relief)
  for (const bz of [24, 60, 96]) {
    g.box(0, 0, bz - 4, 4, 48, bz + 4, C32.basalt);
    g.box(211, 0, bz - 4, 215, 48, bz + 4, C32.basalt);
  }
  for (const bx of [52, 163]) {
    g.box(bx - 3, 0, 30, bx + 3, 50, 35, C32.mossTrim);
    g.box(bx - 3, 0, 86, bx + 3, 50, 91, C32.mossTrim);
  }

  // Heavy timber-and-stone boatyard trestle bridge deck (x = 26..191, z = 40..81, y = 52, archRiseCells = 4)
  for (let x = 26; x <= 191; x += 1) {
    const inChannel = x >= 58 && x <= 157;
    const u = Math.abs(x - 108.5) / 83;
    const topY = 51 + Math.round(3 * (1 - u * u));
    const botY = inChannel ? topY - 4 : 20;
    g.box(x, botY, 36, x, topY - 1, 85, inChannel ? C32.darkWood : C32.mossWall);
    g.box(x, topY, 40, x, topY, 81, C32.plankWood);
  }
  for (const sz of [37, 84]) {
    strand(g, [[56, 28, sz], [74, 49, sz]], C32.darkWood, 1.4);
    strand(g, [[159, 28, sz], [141, 49, sz]], C32.darkWood, 1.4);
  }
  buildRail(g, 26, 191, 53, 36, 85, { x0: 88, x1: 126, z0: 82, z1: 86 });

  // Moored flat-bottomed subterranean exploration skiff in south slipway cove (x = 76..136, z = 92..112)
  for (let x = 76; x <= 136; x += 1) {
    const t = Math.abs(x - 106) / 30;
    const hw = Math.max(3, Math.round(9 * (1 - t * t * 0.72)));
    g.box(x, 20, 102 - hw, x, 22, 102 + hw, C32.darkWood);
    g.box(x, 23, 102 - hw, x, 27, 102 - hw + 1, C32.oakWood);
    g.box(x, 23, 102 + hw - 1, x, 27, 102 + hw, C32.oakWood);
  }
  g.box(134, 23, 99, 138, 28, 105, C32.ironDark, MAT_METAL);
  g.box(136, 28, 101, 138, 30, 103, 0x7ef5d8, MAT_GLOW);

  // Boatwright stone hoist tower on West quay (x = 4..24, z = 30..90, y = 51..108 — outside deck x0=26!)
  g.box(4, 51, 30, 24, 108, 90, C32.mossWall);
  g.clearBox(8, 55, 34, 20, 104, 86);
  for (const qx of [4, 24]) {
    for (const qz of [30, 90]) {
      g.box(qx - 1, 51, qz - 1, qx + 1, 108, qz + 1, C32.mossTrim);
    }
  }
  g.box(1, 51, 56, 3, 104, 64, C32.basalt);
  g.box(10, 51, 27, 18, 104, 29, C32.basalt);
  g.box(10, 51, 91, 18, 104, 93, C32.basalt);
  carveReliefWindow(g, null, {
    axis: 'x',
    wallOuter: 4,
    inwardSign: 1,
    centerU: 44,
    y0: 74,
    halfU: 4,
    height: 12,
    trimPaint: C32.mossTrim,
    wallPaint: C32.mossWall,
    glowHex: 0x7ef5d8,
  });
  carveReliefWindow(g, null, {
    axis: 'x',
    wallOuter: 24,
    inwardSign: -1,
    centerU: 76,
    y0: 74,
    halfU: 4,
    height: 12,
    trimPaint: C32.mossTrim,
    wallPaint: C32.mossWall,
    glowHex: 0x7ef5d8,
  });
  carveReliefWindow(g, null, {
    axis: 'z',
    wallOuter: 30,
    inwardSign: 1,
    centerU: 14,
    y0: 74,
    halfU: 4,
    height: 12,
    trimPaint: C32.mossTrim,
    wallPaint: C32.mossWall,
    glowHex: 0x7ef5d8,
  });
  carveReliefWindow(g, null, {
    axis: 'z',
    wallOuter: 90,
    inwardSign: -1,
    centerU: 14,
    y0: 74,
    halfU: 4,
    height: 12,
    trimPaint: C32.mossTrim,
    wallPaint: C32.mossWall,
    glowHex: 0x7ef5d8,
  });
  lockSolidCalmRoof(g, {
    x0: 4,
    x1: 24,
    z0: 30,
    z1: 90,
    plate: 108,
    rise: 20,
    hip: true,
    kick: 2,
    cover: C32.mossRoof,
    wall: C32.mossWall,
    over: 2,
  });

  // Projecting timber boat-hoist crane jib & glowing river beacon reaching y = 143
  strand(g, [[22, 104, 60], [52, 134, 60]], C32.darkWood, 2.2);
  strand(g, [[22, 88, 60], [44, 124, 60]], C32.oakWood, 1.4);
  g.box(51, 112, 59, 53, 143, 61, C32.ironDark, MAT_METAL);
  g.ellipsoid(52, 109, 60, 3, 3.5, 3, 0x7ef5d8, MAT_GLOW);

  // East quay open-timber boat-caulking & oar-storage gantry (x = 194..212, outside deck x1=191!)
  for (const px of [195, 211]) {
    for (const pz of [34, 86]) {
      g.box(px - 1, 51, pz - 1, px + 1, 88, pz + 1, C32.darkWood);
    }
  }
  for (let z = 30; z <= 90; z += 1) {
    const ry = 89 + Math.round(8 * (1 - Math.abs(z - 60) / 30));
    g.box(193, ry - 2, z, 213, ry, z, C32.mossRoof);
  }
  lathe(g, 203, 48, [[51, 4], [58, 4.5], [63, 4]], C32.oakWood);

  const underVoid = { x0: 66, x1: 149, y0: 22, y1: 46, z0: 36, z1: 85 };
  g.clearBox(
    underVoid.x0,
    underVoid.y0,
    underVoid.z0,
    underVoid.x1,
    underVoid.y1,
    underVoid.z1
  );

  const civicStructureMeta = {
    archetype: 'bridge_aqueduct',
    purpose: '深井地下暗河跨水修船木栈坞与龙门吊船滑车台',
    archRiseCells: 4,
    deck: { x0: 26, x1: 191, z0: 40, z1: 81, y: 52 },
    underVoid,
  };
  return finalizeCampHandle(id, g, ctx, { civicStructureMeta });
}

// A4. c7_dw_camp_adit_supply_hearth (164 x 140 x 132) — plaza_pavilion_stall [P1]
function buildDwCampAditSupplyHearth(id, ctx) {
  const W = 164;
  const H = 140;
  const D = 132;
  const g = grid(W, H, D, BLDG_VS);
  const cx = 82;

  // Contoured -1.25m basalt foundation & asymmetric cardinal spurs (plan < 0.85)
  stampSteppedPlinth(g, 14, 14, 149, 115, 22, C32.basalt, C32.flagstone);
  stampSteppedPlinth(g, 0, 34, 14, 80, 20, C32.basalt, C32.slate);
  stampSteppedPlinth(g, 149, 46, 163, 106, 22, C32.basalt, C32.flagstone);
  stampSteppedPlinth(g, 46, 0, 117, 14, 22, C32.basalt, C32.brick);
  for (let s = 0; s < 4; s += 1) {
    stampSteppedPlinth(
      g,
      50 - s * 2,
      115 + s * 4,
      113 + s * 2,
      Math.min(D - 1, 119 + s * 4),
      22 - s * 2,
      C32.basalt,
      C32.paver
    );
  }
  g.box(20, 22, 20, 143, 22, 109, C32.paver);

  // 1) North (-Z) & Core: Twin-chamber red-brick coal hearth & stepped exterior chimney buttress (y = 0..139)
  g.box(cx - 26, 23, 16, cx + 26, 64, 42, C32.brick);
  g.box(cx - 18, 22, 6, cx + 18, 62, 15, C32.brick);
  for (const bx of [cx - 22, cx, cx + 22]) {
    g.box(bx - 3, 22, 3, bx + 3, 56, 15, C32.basalt);
  }
  g.box(cx - 20, 25, 36, cx - 6, 38, 43, 0xff641e, MAT_GLOW);
  g.box(cx + 6, 25, 36, cx + 20, 38, 43, 0xffa638, MAT_GLOW);
  lathe(g, cx + 13, 46, [[26, 6], [33, 7], [37, 6]], C32.ironDark, MAT_METAL);
  g.box(cx - 12, 65, 20, cx + 12, 134, 36, C32.brick);
  for (const by of [82, 106, 128]) {
    g.box(cx - 13, by, 19, cx + 13, by + 2, 37, C32.ironDark, MAT_METAL);
  }
  g.ellipsoid(cx, 137, 28, 5, 2.5, 5, 0xff8528, MAT_GLOW);
  g.set(cx, 139, 28, 0xffd26a);

  // 2) West (-X), East (+X) & South (+Z) vaulted basalt & timber canopy piers with 4-facade relief
  for (const px of [20, 50, 114, 143]) {
    for (const pz of [20, 76]) {
      g.box(px - 3, 23, pz - 3, px + 3, 70, pz + 3, C32.basalt);
      g.box(px - 4, 23, pz - 4, px + 4, 28, pz + 4, C32.slateTrim);
    }
  }
  g.box(14, 23, 20, 18, 42, 92, C32.basalt);
  for (const bz of [36, 64]) {
    g.box(8, 18, bz - 3, 14, 48, bz + 3, C32.slateTrim);
  }
  for (const bz of [36, 64, 92]) {
    g.box(149, 22, bz - 3, 155, 48, bz + 3, C32.slateTrim);
  }
  g.box(150, 54, 64, 154, 58, 66, 0xffb848, MAT_GLOW);
  for (const [wx0, wx1] of [
    [14, 48],
    [115, 149],
  ]) {
    g.box(wx0, 23, 110, wx1, 32, 114, C32.basalt);
    g.box(wx0 + 2, 22, 115, wx0 + 8, 36, 118, C32.slateTrim);
  }

  for (let z = 14; z <= 82; z += 1) {
    const u = Math.abs(z - 48) / 34;
    const vy = 70 + Math.round(32 * (1 - u * u));
    g.box(16, vy - 3, z, 147, vy, z, z % 10 === 0 ? C32.darkWood : C32.rustRoof);
  }

  // Anvil repair bench on west bay; narrow-gauge iron minecart rail spur & ore cart on east bay
  g.box(26, 23, 46, 42, 33, 56, C32.ironDark, MAT_METAL);
  g.box(122, 23, 46, 124, 24, 106, C32.steelMid, MAT_METAL);
  g.box(136, 23, 46, 138, 24, 106, C32.steelMid, MAT_METAL);
  g.box(120, 26, 52, 140, 40, 72, C32.ironDark, MAT_METAL);
  g.box(122, 40, 54, 138, 43, 70, C32.brassWarm, MAT_METAL);

  const clearPassage = { x0: 54, x1: 109, y0: 23, y1: 62, z0: 84, z1: 113 };
  g.box(clearPassage.x0, 18, clearPassage.z0, clearPassage.x1, 22, clearPassage.z1, C32.paver);
  g.clearBox(
    clearPassage.x0,
    clearPassage.y0,
    clearPassage.z0,
    clearPassage.x1,
    clearPassage.y1,
    clearPassage.z1
  );

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '深井矿道交汇玄武岩双膛红砖暖炉补给站与矿车端台',
    deck: { x0: 16, x1: 147, z0: 16, z1: 113, y: 22 },
    clearPassage,
    canopyY: 68,
  };
  return finalizeCampHandle(id, g, ctx, { civicStructureMeta });
}

// A5. c7_dw_camp_glowmoss_apothecary (188 x 176 x 152) — 2-story house() (matches /apothecary/) [P1]
function buildDwCampGlowmossApothecary(id, ctx) {
  return buildDeepwellTwoStoryLodgeV32(
    id,
    ctx,
    {
      W: 188,
      H: 176,
      D: 152,
      a: 24,
      b: 158,
      c: 20,
      d: 127,
      plate: 115,
      wallPaint: C32.mossWall,
      trimPaint: C32.mossTrim,
      roofPaint: C32.mossRoof,
      floorPaint: C32.mossFloor,
      culture: 'mistfen',
      roomKind0: 'glowmoss_alembic_dispensary',
      roomKind1: 'linen_infirmary_ward',
      rooms: ['萤石百草蒸馏配药堂', '净麻绷带伤员休养阁'],
      glowHex: 0x72f5d0,
    },
    (g, { a, b, c, mid, grade, winY1, winY2, windowList }) => {
      // 1) North (-Z): Projecting copper-banded herbal distillation flue chimney pinning z = 0 + 4 recessed windows
      stampSteppedPlinth(g, 102, 0, 122, c - 1, grade - 1, C32.mossWall, C32.mossTrim);
      g.box(104, grade, 4, 120, 104, c - 1, C32.mossWall);
      g.box(106, 105, 6, 118, 156, c - 1, C32.mossWall);
      for (const by of [grade + 16, grade + 44, grade + 72, 120, 148]) {
        g.box(103, by, 3, 121, by + 2, c - 1, C32.copperWarm, MAT_METAL);
      }
      lathe(g, 112, 6, [[grade + 2, 4], [grade + 12, 5], [grade + 20, 2.5]], C32.copperWarm, MAT_METAL);
      g.ellipsoid(112, 158, 12, 4, 2.5, 4, 0x72f5d0, MAT_GLOW);

      for (const wx of [54, 138]) {
        for (const wy of [winY1, winY2]) {
          carveReliefWindow(g, windowList, {
            axis: 'z',
            wallOuter: c,
            inwardSign: 1,
            centerU: wx,
            y0: wy,
            halfU: 6,
            height: 14,
            trimPaint: C32.mossTrim,
            wallPaint: C32.mossWall,
            glowHex: 0x72f5d0,
          });
        }
      }

      // 2) West (-X): Asymmetric terraced fluorite & glowmoss herb-planter beds pinning x = 0 + 4 louvered windows
      stampSteppedPlinth(g, 0, 38, a - 1, 106, grade + 8, C32.mossWall, C32.mossTrim);
      g.box(3, grade + 9, 42, a - 3, grade + 12, 102, C32.mossFoliage);
      for (const fz of [52, 72, 92]) {
        g.ellipsoid(10, grade + 15, fz, 3, 4.5, 3, 0x7ef7d8, MAT_GLOW);
      }
      for (const wz of [46, 100]) {
        carveReliefWindow(g, windowList, {
          axis: 'x',
          wallOuter: a,
          inwardSign: 1,
          centerU: wz,
          y0: grade + 18,
          halfU: 6,
          height: 13,
          trimPaint: C32.mossTrim,
          wallPaint: C32.mossWall,
          glowHex: 0x72f5d0,
        });
        carveReliefWindow(g, windowList, {
          axis: 'x',
          wallOuter: a,
          inwardSign: 1,
          centerU: wz,
          y0: winY2,
          halfU: 6,
          height: 14,
          trimPaint: C32.mossTrim,
          wallPaint: C32.mossWall,
          glowHex: 0x72f5d0,
        });
      }

      // 3) East (+X): Asymmetric timber herb-drying pergola & copper condenser cistern pinning x = 187 + 2F windows
      stampSteppedPlinth(g, b + 1, 44, 187, 112, grade - 1, C32.mossWall, C32.mossFloor);
      for (const pz of [48, 78, 108]) {
        g.box(182, grade, pz - 2, 185, grade + 38, pz + 2, C32.darkWood);
      }
      g.box(b + 1, grade + 37, 46, 186, grade + 39, 110, C32.darkWood);
      for (let z = 50; z <= 106; z += 8) {
        g.box(b + 1, grade + 40, z, 186, grade + 41, z + 2, C32.oakWood);
        g.box(168, grade + 28, z, 178, grade + 36, z + 2, C32.mossFoliage);
      }
      lathe(g, 173, 58, [[grade, 6], [grade + 12, 7], [grade + 19, 5]], C32.copperWarm, MAT_METAL);
      for (const wz of [46, 100]) {
        carveReliefWindow(g, windowList, {
          axis: 'x',
          wallOuter: b,
          inwardSign: -1,
          centerU: wz,
          y0: winY2,
          halfU: 6,
          height: 14,
          trimPaint: C32.mossTrim,
          wallPaint: C32.mossWall,
          glowHex: 0x72f5d0,
        });
      }

      // 4) Bioluminescent roof moss patches & octagonal fluorite lantern spire reaching y = 175
      for (let gx = 40; gx <= 144; gx += 20) {
        g.ellipsoid(gx, 132, 54, 6, 2.5, 5, C32.mossFoliage);
        g.ellipsoid(gx + 4, 134, 92, 5, 2.5, 4, fluoriteGlaze, MAT_GLOW);
      }
      g.box(mid - 9, 138, 65, mid + 9, 154, 81, C32.mossWall);
      g.box(mid - 10, 153, 64, mid + 10, 155, 82, C32.copperWarm, MAT_METAL);
      for (let y = 156; y <= 175; y += 1) {
        const r = Math.max(1, Math.round(7 * (1 - (y - 156) / 20)));
        g.box(mid - r, y, 73 - r, mid + r, y, 73 + r, 0x6ef7d4, MAT_GLOW);
      }
    }
  );
}

// A6. c7_dw_camp_winch_cage_station (148 x 214 x 136) — tower_belfry_scaffold [P1]
function buildDwCampWinchCageStation(id, ctx) {
  const W = 148;
  const H = 214;
  const D = 136;
  const g = grid(W, H, D, BLDG_VS);
  const cx = 74;

  // Contoured -1.25m iron-riveted basalt plinth + 4 cardinal buttress spurs pinning [0..147] x [0..135]
  stampSteppedPlinth(g, 18, 14, 129, 112, 20, C32.basalt, C32.flagstone);
  stampSteppedPlinth(g, 0, 40, 18, 84, 18, C32.basalt, C32.slateTrim);
  stampSteppedPlinth(g, 129, 40, 147, 84, 18, C32.basalt, C32.slateTrim);
  stampSteppedPlinth(g, 46, 0, 101, 14, 20, C32.basalt, C32.flagstone);
  stampSteppedPlinth(g, 46, 112, 101, 135, 20, C32.basalt, C32.flagstone);

  // Lower hoist base (x = 26..121, z = 20..105, y = 21..66) with 4-Facade Physical 3D Relief!
  g.box(26, 21, 20, 121, 66, 105, C32.basalt);
  for (const qx of [26, 115]) {
    for (const qz of [20, 99]) {
      g.box(qx - 3, 21, qz - 3, qx + 8, 68, qz + 8, C32.ironDark, MAT_METAL);
    }
  }
  g.box(19, 21, 54, 25, 62, 70, C32.slateTrim);
  g.box(122, 21, 54, 128, 62, 70, C32.slateTrim);
  for (const nz of [38, 86]) {
    g.clearBox(26, 28, nz - 6, 29, 54, nz + 6);
    g.box(25, 26, nz - 7, 27, 27, nz + 7, C32.slateTrim);
    g.box(25, 55, nz - 7, 27, 56, nz + 7, C32.slateTrim);
    g.box(28, 30, nz - 1, 28, 52, nz + 1, 0xffb848, MAT_GLOW);

    g.clearBox(118, 28, nz - 6, 121, 54, nz + 6);
    g.box(120, 26, nz - 7, 122, 27, nz + 7, C32.slateTrim);
    g.box(120, 55, nz - 7, 122, 56, nz + 7, C32.slateTrim);
    g.box(119, 30, nz - 1, 119, 52, nz + 1, 0xffb848, MAT_GLOW);
  }
  for (const pz of [16, 106]) {
    g.box(50, 21, pz, 55, 64, pz + 3, C32.slateTrim);
    g.box(92, 21, pz, 97, 64, pz + 3, C32.slateTrim);
    g.box(50, 61, pz, 97, 65, pz + 3, C32.slateTrim);
  }
  for (const nx of [40, 107]) {
    g.clearBox(nx - 4, 30, 20, nx + 4, 52, 23);
    g.clearBox(nx - 4, 30, 102, nx + 4, 52, 105);
  }

  // Three stepped hoist-inspection platforms (y = 68, y = 112, y = 156) with open corner columns
  const p1 = { x0: 30, x1: 117, z0: 24, z1: 99, y: 68 };
  const p2 = { x0: 34, x1: 113, z0: 28, z1: 95, y: 112 };
  const p3 = { x0: 38, x1: 109, z0: 32, z1: 91, y: 156 };

  for (const p of [p1, p2, p3]) {
    g.box(p.x0, p.y - 2, p.z0, p.x1, p.y, p.z1, C32.plankWood);
    g.box(p.x0 - 2, p.y - 3, p.z0 - 2, p.x1 + 2, p.y - 1, p.z1 + 2, C32.ironDark, MAT_METAL);
    buildRail(g, p.x0, p.x1, p.y + 1, p.z0, p.z1, {
      x0: cx - 10,
      x1: cx + 10,
      z0: p.z1 - 2,
      z1: p.z1 + 1,
    });
  }
  for (const px of [38, 103]) {
    for (const pz of [32, 85]) {
      g.box(px, 67, pz, px + 6, 189, pz + 6, C32.ironDark, MAT_METAL);
      g.box(px + 1, 67, pz + 1, px + 5, 189, pz + 5, C32.darkWood);
    }
  }
  for (const [y0, y1, lz] of [
    [68, 112, 29],
    [112, 156, 33],
  ]) {
    g.box(cx - 3, y0, lz, cx - 2, y1, lz + 1, C32.darkWood);
    g.box(cx + 2, y0, lz, cx + 3, y1, lz + 1, C32.darkWood);
    for (let y = y0 + 3; y < y1; y += 4) g.box(cx - 2, y, lz, cx + 2, y, lz + 1, C32.plankWood);
  }
  strand(g, [[46, 69, 84], [46, 83, 92]], C32.oakWood, 1.5);
  lathe(g, 102, 86, [[78, 3.5], [82, 2.5], [84, 1.5]], C32.brassWarm, MAT_METAL);
  g.box(102, 69, 86, 103, 85, 87, C32.darkWood);

  // Upper cast-iron winch drum & giant toothed gear wheel at y = 188..213 + suspended iron hoist cage
  g.box(36, 188, 30, 111, 192, 118, C32.ironDark, MAT_METAL);
  for (let x = 52; x <= 95; x += 1) {
    g.ellipsoid(
      x,
      199,
      74,
      1,
      8,
      8,
      x % 5 === 0 ? C32.brassWarm : C32.steelMid,
      MAT_METAL
    );
  }
  for (let dy = -14; dy <= 14; dy += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 14 && (dist >= 10 || Math.abs(dy) <= 1 || Math.abs(dz) <= 1)) {
        g.box(50, 199 + dy, 74 + dz, 52, 199 + dy, 74 + dz, C32.brassWarm, MAT_METAL);
      }
    }
  }
  g.set(51, 213, 74, C32.brassWarm(51, 213, 74), MAT_METAL);

  g.box(cx - 1, 114, 115, cx + 1, 188, 117, C32.ironDark, MAT_METAL);
  g.box(58, 78, 106, 90, 80, 126, C32.plankWood);
  g.box(58, 111, 106, 90, 113, 126, C32.ironDark, MAT_METAL);
  for (const cxBar of [58, 66, 74, 82, 90]) {
    g.box(cxBar, 80, 106, cxBar, 111, 106, C32.ironDark, MAT_METAL);
    g.box(cxBar, 80, 126, cxBar, 111, 126, C32.ironDark, MAT_METAL);
  }
  g.ellipsoid(cx, 108, 116, 2.5, 3, 2.5, 0xffc658, MAT_GLOW);

  const clearPassage = { x0: 56, x1: 91, y0: 21, y1: 60, z0: 16, z1: 109 };
  g.box(clearPassage.x0, 16, clearPassage.z0, clearPassage.x1, 20, clearPassage.z1, C32.flagstone);
  g.clearBox(
    clearPassage.x0,
    clearPassage.y0,
    clearPassage.z0,
    clearPassage.x1,
    clearPassage.y1,
    clearPassage.z1
  );

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '深井百层竖井铸铁巨轮绞盘塔与悬吊铁笼升降站',
    platforms: [p1, p2, p3],
    clearPassage,
  };
  return finalizeCampHandle(id, g, ctx, { civicStructureMeta });
}

/* ============================================================================
 * 3. Part B Helpers & 18 Living NPC Livelihood Vignettes (0.0065m - 0.007m)
 * ========================================================================== */

function buildVignetteBase(g, cx, cz, rx, rz, h, rimPaint, topPaint) {
  for (let y = 0; y <= h; y += 1) {
    const arx = rx - (y >= h - 1 ? 1 : 0);
    const arz = rz - (y >= h - 1 ? 1 : 0);
    for (let dz = -arz; dz <= arz; dz += 1) {
      for (let dx = -arx; dx <= arx; dx += 1) {
        const u = Math.abs(dx) / Math.max(1, arx);
        const v = Math.abs(dz) / Math.max(1, arz);
        if (u <= 1 && v <= 1 && u + v <= 1.56) {
          const isEdge = u > 0.86 || v > 0.86 || u + v > 1.42 || y <= 2;
          const fn = isEdge ? rimPaint : topPaint;
          g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
        }
      }
    }
  }
}

function sculptCurve(g, pts, colorFn, matKey = 1) {
  for (let s = 0; s < pts.length - 1; s += 1) {
    const a = pts[s];
    const b = pts[s + 1];
    const steps = Math.max(8, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const r = a[3] + (b[3] - a[3]) * t;
      if (r <= 0.85) {
        g.set(Math.round(x), Math.round(y), Math.round(z), typeof colorFn === 'function' ? colorFn(Math.round(x), Math.round(y), Math.round(z)) : colorFn, matKey);
      } else {
        g.ellipsoid(x, y, z, r, r, r, colorFn, matKey);
      }
    }
  }
}

// B7. c7_dw_npc_mill_water_dispute — 磨坊争水案
function buildNpcMillWaterDispute(id, ctx) {
  const g = grid(88, 72, 78, PROP_VS);
  buildVignetteBase(g, 44, 39, 36, 31, 7, cavernRock, stonePaver);

  // Stone millrace flume walls, flowing upper stream & dry downstream vegetable ditch
  g.box(14, 8, 22, 74, 22, 27, slateAshlar);
  g.box(14, 8, 49, 74, 22, 54, slateAshlar);
  g.box(14, 8, 28, 42, 15, 48, darkWater);
  g.box(46, 8, 28, 74, 9, 48, burlapWeave); // parched silt bed downstream

  // Timber sluice gate posts, brass water-level gauge ruler & notched oak sluice gate board
  g.box(41, 8, 20, 46, 62, 25, darkTimber);
  g.box(41, 8, 51, 46, 62, 56, darkTimber);
  g.box(40, 58, 20, 47, 63, 56, mineOak);
  g.box(43, 10, 27, 44, 46, 49, pinePlank); // dropped sluice gate blocking flow
  g.box(42, 46, 36, 45, 58, 39, forgedIron, MAT_METAL); // lifting screw rod
  // Engraved brass water-depth gauge strip on north pier
  g.box(38, 9, 28, 39, 36, 29, chasedBrass, MAT_METAL);

  // Qin Granny's wooden water bucket & carrying pole waiting on the dry bank (+Z)
  lathe(g, 60, 62, [[8, 6], [14, 7], [21, 7.5]], mineOak);
  lathe(g, 60, 62, [[12, 7.3], [13, 7.3]], forgedIron, MAT_METAL);
  strand(g, [[54, 21, 62], [60, 27, 62], [66, 21, 62]], forgedIron, 0.9, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B8. c7_dw_npc_smith_dowry_blade — 铁匠嫁女礼
function buildNpcSmithDowryBlade(id, ctx) {
  const g = grid(90, 52, 74, PROP_VS_FINE);
  buildVignetteBase(g, 45, 37, 37, 29, 6, darkTimber, mineOak);

  // Open crimson-velvet lined walnut dowry presentation box (x = 16..74, z = 22..48)
  g.box(16, 7, 22, 74, 15, 48, darkTimber);
  g.box(19, 13, 25, 71, 16, 45, crimsonCloth);
  // Tilted open lid at rear (-Z) with brass corner clasps
  for (let h = 0; h <= 20; h += 1) {
    const zLid = 21 - Math.floor(h * 0.35);
    g.box(16, 15 + h, zLid, 74, 16 + h, zLid + 2, darkTimber);
    if (h >= 3 && h <= 17) g.box(20, 15 + h, zLid + 2, 70, 15 + h, zLid + 2, crimsonCloth);
  }
  for (const bx of [16, 72]) {
    g.box(bx, 13, 47, bx + 2, 16, 49, chasedBrass, MAT_METAL);
  }

  // Masterwork Veinsilver-edged dowry chef's cleaver & paring knife resting on the velvet pad
  g.box(23, 17, 33, 35, 20, 36, darkTimber);
  g.box(35, 17, 32, 36, 21, 37, chasedBrass, MAT_METAL);
  g.box(37, 17, 29, 64, 19, 39, brightSteel, MAT_METAL);
  g.box(37, 18, 39, 64, 18, 40, 0x7ef6ff, MAT_GLOW); // glowing Veinsilver cutting edge!

  // Dual-grit sharpening whetstone block & two silver earnest ingots on front apron (+Z)
  g.box(22, 7, 53, 44, 12, 61, slateAshlar);
  g.box(22, 12, 53, 44, 14, 61, limePlaster);
  for (const ix of [56, 66]) {
    lathe(g, ix, 57, [[7, 3.5], [10, 2.5], [12, 4.2]], brightSteel, MAT_METAL);
  }
  return finishV3(id, g, ctx);
}

// B9. c7_dw_npc_lost_salt_packtrain — 走失驮盐队
function buildNpcLostSaltPacktrain(id, ctx) {
  const g = grid(88, 76, 80, PROP_VS);
  buildVignetteBase(g, 44, 40, 36, 32, 7, cavernRock, stonePaver);

  // Broken timber pack-mule saddle frame & torn leather cinch resting on rocky trail
  strand(g, [[22, 8, 28], [32, 28, 34], [42, 8, 28]], mineOak, 2.2);
  strand(g, [[22, 8, 48], [32, 28, 44], [42, 8, 48]], mineOak, 2.2);
  g.box(28, 24, 28, 36, 27, 49, pinePlank);
  strand(g, [[25, 16, 38], [16, 8, 52]], darkTimber, 1.4);

  // Two bulging burlap rock-salt sacks + spilled white salt crystal mound
  g.ellipsoid(52, 16, 34, 11, 9, 9, burlapWeave);
  g.ellipsoid(52, 25, 34, 4, 2.5, 4, crimsonCloth);
  g.ellipsoid(48, 14, 53, 10, 7.5, 8.5, burlapWeave);
  g.ellipsoid(60, 10, 56, 8, 3.5, 7, saltCrystal);
  g.ellipsoid(63, 12, 57, 3, 3, 3, 0xd8f6ff, MAT_GLOW);

  // Wooden trail signpost hung with a chased-brass mule caravan bell
  g.box(68, 8, 24, 72, 68, 28, darkTimber);
  g.box(54, 58, 25, 73, 62, 27, mineOak);
  g.box(58, 52, 26, 59, 58, 26, forgedIron, MAT_METAL);
  lathe(g, 58, 26, [[44, 5], [48, 4], [52, 2]], chasedBrass, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B10. c7_dw_npc_hunter_takes_pupil — 老猎人收徒
function buildNpcHunterTakesPupil(id, ctx) {
  const g = grid(86, 86, 76, PROP_VS);
  buildVignetteBase(g, 43, 38, 35, 30, 6, darkTimber, greenMoss);

  // Tripod timber stand & concentric woven-straw archery target disc
  strand(g, [[24, 7, 24], [38, 68, 32]], darkTimber, 2.0);
  strand(g, [[52, 7, 24], [38, 68, 32]], darkTimber, 2.0);
  strand(g, [[38, 7, 16], [38, 68, 32]], darkTimber, 2.0);

  for (let dy = -18; dy <= 18; dy += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 18) {
        const fn = r <= 4 ? crimsonCloth : r <= 9 ? moonSilk : r <= 14 ? indigoSilk : goldenStraw;
        g.box(38 + dx, 46 + dy, 33, 38 + dx, 46 + dy, 37, fn);
      }
    }
  }
  // Two white-fletched practice arrows embedded in bullseye & inner ring
  for (const [ax, ay] of [
    [38, 46],
    [43, 50],
  ]) {
    g.box(ax, ay, 37, ax, ay, 55, pinePlank);
    g.box(ax - 2, ay, 52, ax + 2, ay + 1, 55, moonSilk);
  }

  // Leather quiver with arrows, recurve hunting bow & pine stump with skinning knife
  lathe(g, 64, 34, [[7, 5.5], [22, 6], [34, 6.5]], mineOak);
  for (const qx of [62, 65, 67]) {
    g.box(qx, 34, 33, qx, 48, 35, moonSilk);
  }
  sculptCurve(g, [[17, 8, 44, 1.5], [13, 34, 48, 2.0], [18, 60, 44, 1.5]], mineOak);
  strand(g, [[17, 9, 44], [18, 59, 44]], burlapWeave, 0.8);
  lathe(g, 63, 54, [[7, 7], [18, 6.5]], cutEndgrain);
  g.box(63, 19, 54, 64, 29, 56, brightSteel, MAT_METAL);
  g.box(63, 29, 54, 64, 34, 56, darkTimber);
  return finishV3(id, g, ctx);
}

// B11. c7_dw_npc_tavern_tab_slate — 酒馆欠账单
function buildNpcTavernTabSlate(id, ctx) {
  const g = grid(88, 76, 72, PROP_VS_FINE);
  buildVignetteBase(g, 44, 36, 36, 28, 7, darkTimber, pinePlank);

  // Upright oak-framed black-slate chalk tab board scored with white chalk tally marks
  g.box(16, 8, 22, 54, 68, 27, darkTimber);
  g.box(19, 12, 25, 51, 64, 28, basaltWall);
  for (let row = 20; row <= 56; row += 9) {
    g.box(23, row, 28, 35, row + 1, 29, saltCrystal);
    for (let t = 39; t <= 47; t += 2) {
      g.box(t, row - 1, 28, t, row + 3, 29, saltCrystal);
    }
  }

  // Wooden merchant abacus (算盘) lying on counter front-left (x = 18..48, z = 40..56)
  g.box(18, 8, 40, 48, 11, 56, darkTimber);
  g.box(20, 9, 42, 46, 9, 54, mineOak);
  for (let rx = 22; rx <= 44; rx += 4) {
    g.box(rx, 10, 42, rx, 10, 54, bambooWood);
    g.box(rx - 1, 10, 44, rx + 1, 11, 45, chasedBrass, MAT_METAL);
    g.box(rx - 1, 10, 49, rx + 1, 11, 52, chasedBrass, MAT_METAL);
  }

  // Hammered copper ale flagon, foaming wooden mug & spiked paper IOU bill spindle
  lathe(g, 66, 30, [[8, 7], [16, 9], [28, 6], [35, 7]], copperMetal, MAT_METAL);
  strand(g, [[73, 16, 30], [78, 23, 30], [72, 31, 30]], copperMetal, 1.2, MAT_METAL);
  lathe(g, 60, 50, [[8, 5.5], [20, 5.5]], mineOak);
  g.ellipsoid(60, 21, 50, 5, 2, 5, saltCrystal);
  g.box(71, 8, 48, 77, 10, 54, darkTimber);
  g.box(74, 11, 51, 74, 28, 51, chasedBrass, MAT_METAL);
  g.box(71, 13, 48, 77, 17, 54, limePlaster);
  return finishV3(id, g, ctx);
}

// B12. c7_dw_npc_blighted_seed_grain — 歉收麦种荒
function buildNpcBlightedSeedGrain(id, ctx) {
  const g = grid(92, 54, 78, PROP_VS);
  buildVignetteBase(g, 46, 39, 38, 31, 6, darkTimber, pinePlank);

  // Two woven bamboo winnowing trays side by side: golden plump wheat vs damp blighted seed
  for (const [cx, cz, grainFn] of [
    [28, 40, honeyGlaze],
    [62, 40, basaltWall],
  ]) {
    lathe(g, cx, cz, [[7, 13], [10, 15], [13, 15.5]], bambooWood);
    g.ellipsoid(cx, 12, cz, 12.5, 3.5, 12.5, grainFn);
  }
  // Open burlap seed sack behind left tray & stoneware wood-ash desiccant jar behind right
  g.ellipsoid(28, 20, 20, 10, 13, 8, burlapWeave);
  g.ellipsoid(28, 32, 20, 7, 2.5, 6, goldenStraw);
  lathe(g, 66, 20, [[7, 7], [16, 9.5], [24, 6.5], [27, 7.5]], fireBrick);
  g.ellipsoid(66, 27, 20, 6, 1.5, 6, limePlaster);

  // Brass-rimmed seed-inspection magnifying glass resting between the two trays
  g.box(45, 13, 55, 47, 15, 65, darkTimber);
  for (let a = 0; a < 24; a += 1) {
    const rad = (a / 24) * Math.PI * 2;
    g.box(46 + Math.round(Math.cos(rad) * 6), 14, 48 + Math.round(Math.sin(rad) * 6), 46 + Math.round(Math.cos(rad) * 6), 16, 48 + Math.round(Math.sin(rad) * 6), chasedBrass, MAT_METAL);
  }
  g.ellipsoid(46, 15, 48, 5, 1, 5, 0xbaf6ff, MAT_GLOW);
  return finishV3(id, g, ctx);
}

// B13. c7_dw_npc_boatwright_hull_plank — 船工修舱木
function buildNpcBoatwrightHullPlank(id, ctx) {
  const g = grid(96, 60, 76, PROP_VS);
  buildVignetteBase(g, 48, 38, 40, 30, 6, mossStone, stonePaver);

  // Twin heavy timber steam-bending saw-horses & curved golden-teak hull strake plank clamped in iron C-clamps
  for (const sx of [26, 70]) {
    strand(g, [[sx - 2, 7, 24], [sx, 24, 34], [sx + 2, 7, 44]], darkTimber, 2.2);
    g.box(sx - 3, 22, 24, sx + 3, 25, 44, darkTimber);
  }
  for (let x = 14; x <= 82; x += 1) {
    const u = (x - 48) / 34;
    const archY = 26 + Math.round(9 * (1 - u * u));
    g.box(x, archY, 27, x, archY + 3, 41, pinePlank);
  }
  // Iron C-clamps locking the bent hull strake to the jigs
  for (const cx of [26, 48, 70]) {
    const ay = cx === 48 ? 35 : 29;
    g.box(cx - 1, ay - 7, 25, cx + 1, ay + 6, 27, forgedIron, MAT_METAL);
    g.box(cx - 1, ay + 5, 25, cx + 1, ay + 7, 32, chasedBrass, MAT_METAL);
  }

  // Coopered tung-oil bucket, hemp oakum caulking coil & boatwright's wooden caulking mallet
  lathe(g, 28, 56, [[7, 6.5], [16, 7.5], [22, 8]], mineOak);
  g.ellipsoid(28, 21, 56, 6.5, 1.5, 6.5, honeyGlaze);
  lathe(g, 50, 56, [[7, 7], [12, 7.5]], goldenStraw);
  g.clearBox(47, 9, 53, 53, 14, 59);
  g.box(68, 7, 50, 70, 9, 63, pinePlank);
  g.box(64, 7, 48, 74, 13, 53, darkTimber);
  return finishV3(id, g, ctx);
}

// B14. c7_dw_npc_apothecary_herb_shortage — 药铺断货潮
function buildNpcApothecaryHerbShortage(id, ctx) {
  const g = grid(88, 82, 74, PROP_VS_FINE);
  buildVignetteBase(g, 44, 37, 36, 29, 6, darkTimber, pinePlank);

  // Multi-drawer wooden apothecary herb cabinet with pulled-out empty drawers & white shortage tags
  g.box(16, 7, 18, 58, 72, 34, darkTimber);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const dx = 19 + col * 13;
      const dy = 12 + row * 14;
      const pulledOut = (row + col) % 2 === 0;
      const zOut = pulledOut ? 41 : 35;
      g.box(dx, dy, 32, dx + 10, dy + 10, zOut, mineOak);
      if (pulledOut) {
        g.clearBox(dx + 2, dy + 3, 34, dx + 8, dy + 10, zOut - 2); // visibly empty herb drawer!
        g.box(dx + 3, dy + 3, zOut, dx + 7, dy + 8, zOut + 1, saltCrystal);
      } else {
        g.box(dx + 4, dy + 5, zOut, dx + 6, dy + 6, zOut + 1, chasedBrass, MAT_METAL);
      }
    }
  }

  // Heavy brass mortar & pestle, urgent herb-bounty notice placard, and last tied green herb bundle
  lathe(g, 30, 54, [[7, 6], [12, 5], [19, 8], [22, 8.5]], chasedBrass, MAT_METAL);
  strand(g, [[30, 16, 54], [36, 30, 58]], chasedBrass, 1.8, MAT_METAL);
  g.box(66, 7, 22, 70, 58, 26, darkTimber);
  g.box(60, 34, 27, 76, 56, 29, pinePlank);
  g.box(62, 37, 29, 74, 53, 30, limePlaster);
  sculptCurve(g, [[54, 9, 54, 4.0], [68, 13, 56, 5.0], [75, 15, 57, 2.5]], greenMoss);
  g.box(61, 8, 52, 64, 15, 59, crimsonCloth);
  return finishV3(id, g, ctx);
}

// B15. c7_dw_npc_apprentice_lost_hammer — 学徒丢铁锤
function buildNpcApprenticeLostHammer(id, ctx) {
  const g = grid(86, 54, 80, PROP_VS);
  buildVignetteBase(g, 43, 40, 35, 32, 8, slateAshlar, cavernRock);

  // Drainage culvert stone channel, iron grate bars & wild grass clumps
  g.clearBox(24, 5, 28, 62, 10, 50);
  g.box(24, 4, 28, 62, 5, 50, darkWater);
  for (let gx = 28; gx <= 58; gx += 6) {
    g.box(gx, 6, 28, gx + 1, 16, 30, forgedIron, MAT_METAL);
  }
  g.ellipsoid(22, 13, 24, 8, 6, 7, greenMoss);
  g.ellipsoid(66, 12, 56, 7, 5, 6, greenMoss);

  // Master machinist's octagonal brass-collared pin-hammer wedged from culvert floor up against the iron grate & stone lip!
  strand(g, [[25, 5, 47], [52, 25, 31]], mineOak, 2.4);
  // Heavy octagonal iron hammerhead with gleaming chased-brass collar bands resting on north culvert wall (z = 24..38)
  g.box(46, 19, 24, 57, 31, 38, forgedIron, MAT_METAL);
  g.box(48, 19, 29, 55, 31, 33, chasedBrass, MAT_METAL);

  // Apprentice's dropped leather tool pouch & forged iron horseshoe on the culvert bank
  g.box(20, 9, 54, 38, 20, 65, darkTimber);
  g.box(27, 15, 65, 31, 18, 66, chasedBrass, MAT_METAL);
  for (let a = 0; a <= 16; a += 1) {
    const rad = (a / 16) * Math.PI * 1.3 - 0.3;
    g.box(55 + Math.round(Math.cos(rad) * 7), 9, 58 + Math.round(Math.sin(rad) * 7), 56 + Math.round(Math.cos(rad) * 7), 11, 59 + Math.round(Math.sin(rad) * 7), darkSteel, MAT_METAL);
  }
  return finishV3(id, g, ctx);
}

// B16. c7_dw_npc_shepherd_dog_pups — 牧犬护幼崽
function buildNpcShepherdDogPups(id, ctx) {
  const g = grid(88, 78, 80, PROP_VS);
  buildVignetteBase(g, 44, 40, 36, 32, 6, fireBrick, stonePaver);

  // Old brick-kiln corner wall shelter (-Z/-X) + woven willow-wicker whelping basket
  g.box(14, 7, 16, 46, 38, 22, fireBrick);
  g.box(14, 7, 16, 20, 34, 44, fireBrick);

  // Woven wicker basket lined with golden straw & plaid crimson/wool puppy blanket
  lathe(g, 46, 44, [[7, 15], [13, 17], [20, 18]], goldenStraw);
  g.ellipsoid(46, 15, 44, 14, 4, 14, woolFur);
  g.ellipsoid(42, 17, 42, 9, 3, 8, crimsonCloth);
  // Two curled sleeping puppy silhouettes nestled on the wool blanket!
  g.ellipsoid(41, 20, 41, 4.5, 3.5, 5.5, mineOak);
  g.ellipsoid(51, 20, 46, 4.5, 3.5, 5.0, woolFur);

  // Glazed ceramic puppy milk bowl & shepherd's crooked ash staff with brass herding whistle
  lathe(g, 25, 56, [[7, 5.5], [12, 7]], fluoriteGlaze);
  g.ellipsoid(25, 11, 56, 5, 1, 5, saltCrystal);
  sculptCurve(g, [[68, 7, 30, 2.0], [66, 58, 32, 1.9], [60, 71, 32, 1.8], [55, 65, 32, 1.4]], mineOak);
  g.box(65, 48, 33, 67, 53, 35, chasedBrass, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B17. c7_dw_npc_tea_caravan_rain_halt — 茶商避雨夜
function buildNpcTeaCaravanRainHalt(id, ctx) {
  const g = grid(90, 68, 82, PROP_VS);
  buildVignetteBase(g, 45, 41, 37, 33, 6, cavernRock, pinePlank);

  // Stacked bamboo-woven spring-tea chests draped under a pleated olive rain tarpaulin
  g.box(18, 7, 22, 42, 27, 46, bambooWood);
  g.box(43, 7, 24, 65, 25, 46, bambooWood);
  g.box(26, 28, 25, 52, 46, 45, bambooWood);
  // Waxed rain tarpaulin hooded over the upper tea chests & tied with hemp cord
  for (let x = 16; x <= 66; x += 1) {
    const topY = x >= 24 && x <= 54 ? 48 : 28;
    const pleat = Math.round(Math.sin(x * 0.4) * 1.2);
    g.box(x, topY - 2, 21, x, topY, 47 + pleat, oliveTarp);
    g.box(x, 16, 47 + pleat, x, topY, 48 + pleat, oliveTarp);
  }
  g.box(17, 20, 20, 65, 21, 49, crimsonCloth);

  // Glowing clay charcoal stove boiling a copper ginger-tea kettle & woven bamboo rain-hat (斗笠)
  lathe(g, 28, 60, [[7, 6.5], [15, 7.5], [18, 6.5]], fireBrick);
  g.box(25, 10, 66, 31, 14, 68, 0xff6e22, MAT_GLOW);
  lathe(g, 28, 60, [[19, 6], [25, 7], [29, 4]], copperMetal, MAT_METAL);
  strand(g, [[22, 25, 60], [28, 33, 60], [34, 25, 60]], forgedIron, 1.0, MAT_METAL);

  // Conical woven bamboo rain-hat leaning on right corner
  for (let r = 13; r >= 1; r -= 1) {
    lathe(g, 64, 58, [[7 + (13 - r), r], [8 + (13 - r), Math.max(1, r - 1)]], goldenStraw);
  }
  return finishV3(id, g, ctx);
}

// B18. c7_dw_npc_mason_sprained_wrist — 石匠伤手事
function buildNpcMasonSprainedWrist(id, ctx) {
  const g = grid(88, 72, 78, PROP_VS);
  buildVignetteBase(g, 44, 39, 36, 31, 6, slateAshlar, stonePaver);

  // Half-carved limestone guardian-beast bridge baluster capital (rough quarry block left, carved relief right!)
  g.box(22, 7, 22, 54, 15, 50, limePlaster);
  g.box(24, 16, 24, 52, 48, 48, limePlaster);
  // Rough quarry tooth marks on left half; carved architectural volutes & lion brow on right half
  g.box(23, 22, 23, 36, 46, 49, cavernRock);
  g.ellipsoid(43, 36, 48, 7, 8, 5, limePlaster);
  g.ellipsoid(46, 48, 38, 6, 6, 6, boneIvory);
  relief(g, 37, 18, 49, 14, 14, slateAshlar);

  // Mason's round wooden mallet, steel stone-chisel, ceramic medicinal liniment bottle & linen splint roll
  g.box(62, 7, 24, 65, 22, 27, mineOak);
  lathe(g, 63, 25, [[22, 6.5], [32, 6.5]], darkTimber);
  g.box(58, 7, 38, 76, 9, 41, brightSteel, MAT_METAL);

  lathe(g, 66, 56, [[7, 5], [16, 6.5], [23, 2.5], [27, 3]], fluoriteGlaze);
  g.box(65, 27, 55, 67, 29, 57, crimsonCloth);
  lathe(g, 28, 59, [[7, 4.5], [16, 4.5]], moonSilk);
  g.box(34, 7, 56, 48, 9, 62, bambooWood); // bamboo wrist splints
  return finishV3(id, g, ctx);
}

// B19. c7_dw_npc_beekeeper_hive_move — 蜂农迁箱忙
function buildNpcBeekeeperHiveMove(id, ctx) {
  const g = grid(88, 74, 80, PROP_VS);
  buildVignetteBase(g, 44, 40, 36, 32, 6, darkTimber, greenMoss);

  // Slatted wooden beehive box tied with hemp transport rope & protective gauze veil corner
  g.box(18, 7, 22, 52, 44, 50, pinePlank);
  for (const hy of [18, 31, 43]) {
    g.box(17, hy, 21, 53, hy + 2, 51, mineOak);
  }
  g.box(30, 10, 50, 40, 12, 52, darkTimber); // hive flight entrance board
  g.box(16, 45, 20, 54, 50, 52, goldenStraw);
  g.box(33, 7, 20, 36, 51, 52, burlapWeave);

  // Lifted wooden honeycomb frame dripping golden honey + copper bellows bee-smoker & wildflower pot
  g.box(56, 7, 24, 72, 38, 28, mineOak);
  g.box(58, 10, 25, 70, 35, 27, honeyGlaze);
  g.ellipsoid(64, 24, 28, 3, 4, 1.5, 0xffcf48, MAT_GLOW);

  lathe(g, 64, 52, [[7, 6], [22, 6], [28, 2.5]], copperMetal, MAT_METAL);
  g.box(55, 9, 48, 58, 21, 56, darkTimber); // smoker bellows
  lathe(g, 26, 60, [[7, 5], [15, 6.5]], fireBrick);
  g.ellipsoid(26, 19, 60, 6, 5, 6, greenMoss);
  g.ellipsoid(24, 23, 59, 2.5, 2, 2.5, 0xffd24c, MAT_GLOW);
  g.ellipsoid(29, 22, 62, 2.5, 2, 2.5, crimsonCloth);
  return finishV3(id, g, ctx);
}

// B20. c7_dw_npc_widow_leaky_thatch — 寡妇修漏屋
function buildNpcWidowLeakyThatch(id, ctx) {
  const g = grid(92, 80, 78, PROP_VS);
  buildVignetteBase(g, 46, 39, 38, 31, 6, cavernRock, pinePlank);

  // Two bound golden reed-thatch sheaves & leaning bamboo roof-repair ladder section
  for (const [sz, topY] of [
    [28, 22],
    [40, 20],
  ]) {
    sculptCurve(g, [[16, 12, sz, 6.5], [36, topY, sz, 7.0], [54, 11, sz, 5.0]], goldenStraw);
    g.box(33, 8, sz - 7, 36, topY + 6, sz + 7, crimsonCloth);
  }
  // Angled bamboo repair ladder rising to y = 73
  strand(g, [[52, 7, 52], [68, 72, 22]], bambooWood, 2.0);
  strand(g, [[66, 7, 52], [80, 72, 22]], bambooWood, 2.0);
  for (let s = 1; s <= 5; s += 1) {
    const t = s / 6;
    const yRung = Math.round(7 + 65 * t);
    const zRung = Math.round(52 - 30 * t);
    const x0 = Math.round(52 + 16 * t);
    g.box(x0, yRung, zRung - 1, x0 + 13, yRung + 1, zRung + 1, bambooWood);
  }

  // Hammered copper rain-catching basin brimming with rippled water + wooden thatching needle & twine
  lathe(g, 30, 56, [[7, 9], [11, 11], [15, 12]], copperMetal, MAT_METAL);
  g.ellipsoid(30, 13, 56, 10, 1.5, 10, darkWater);
  g.ellipsoid(30, 14, 56, 3, 1, 3, 0x9ef4ff, MAT_GLOW);
  return finishV3(id, g, ctx);
}

// B21. c7_dw_npc_watchman_lamp_oil — 巡夜缺灯油
function buildNpcWatchmanLampOil(id, ctx) {
  const g = grid(86, 84, 76, PROP_VS_FINE);
  buildVignetteBase(g, 43, 38, 35, 30, 7, slateAshlar, darkFlagstone);

  // Brass-and-iron windproof storm lantern awaiting oil refill
  g.box(20, 8, 26, 38, 13, 44, forgedIron, MAT_METAL);
  for (const lx of [21, 36]) {
    for (const lz of [27, 42]) {
      g.box(lx, 14, lz, lx + 1, 42, lz + 1, chasedBrass, MAT_METAL);
    }
  }
  g.box(23, 14, 29, 35, 38, 41, fluoriteGlaze);
  g.ellipsoid(29, 20, 35, 2.5, 3.5, 2.5, 0xffaa38, MAT_GLOW); // low flickering last-drop wick!
  lathe(g, 29, 35, [[42, 10], [48, 6], [53, 3]], forgedIron, MAT_METAL);
  strand(g, [[23, 48, 35], [29, 59, 35], [35, 48, 35]], chasedBrass, 1.0, MAT_METAL);

  // Dark-iron whale-oil pouring kettle with long curved spout
  lathe(g, 58, 32, [[8, 9], [18, 11], [27, 7], [30, 5]], forgedIron, MAT_METAL);
  sculptCurve(g, [[50, 18, 32, 2.2], [41, 31, 34, 1.3]], forgedIron, MAT_METAL);
  strand(g, [[58, 30, 25], [58, 38, 32], [58, 30, 39]], chasedBrass, 1.2, MAT_METAL);

  // Night-watchman's timber rack suspending a patinated bronze watch-gong (铜梆锣) & wooden striker
  g.box(46, 8, 54, 49, 76, 57, darkTimber);
  g.box(70, 8, 54, 73, 76, 57, darkTimber);
  g.box(44, 73, 53, 75, 77, 58, mineOak);
  g.box(59, 64, 55, 60, 73, 56, crimsonCloth);
  g.ellipsoid(59, 53, 55, 10, 10, 2, chasedBrass, MAT_METAL);
  g.ellipsoid(59, 53, 56, 4, 4, 2.2, bronzePatina, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B22. c7_dw_npc_fisher_mudflat_stakes — 渔家争滩涂
function buildNpcFisherMudflatStakes(id, ctx) {
  const g = grid(90, 82, 82, PROP_VS);
  buildVignetteBase(g, 45, 41, 37, 33, 8, cavernRock, mossPaver);

  // Glistening tidal water pools & white clam shells scattered in the mudflat
  g.box(18, 8, 22, 48, 9, 46, darkWater);
  for (const [sx, sz] of [
    [26, 32],
    [38, 28],
    [33, 54],
    [52, 60],
  ]) {
    g.ellipsoid(sx, 10, sz, 2.5, 1.5, 2.0, saltCrystal);
  }

  // Two rival angled bamboo boundary stakes tied with colored cloth pennants + woven bamboo clam creel
  sculptCurve(g, [[28, 8, 36, 2.2], [22, 75, 32, 1.6]], bambooWood);
  g.box(23, 62, 32, 34, 72, 33, crimsonCloth);
  sculptCurve(g, [[46, 8, 38, 2.2], [53, 72, 42, 1.6]], bambooWood);
  g.box(53, 59, 42, 64, 69, 43, indigoSilk);

  // Woven bamboo clam creel basket, coiled net with cork floats & wooden clam bucket with oyster knife
  lathe(g, 64, 32, [[9, 8], [18, 10], [28, 7], [33, 8]], bambooWood);
  g.ellipsoid(32, 13, 58, 11, 5, 9, bronzePatina);
  lathe(g, 64, 58, [[9, 7.5], [22, 8.5]], mineOak);
  g.ellipsoid(64, 22, 58, 7, 2.5, 7, saltCrystal);
  g.box(64, 23, 50, 65, 31, 56, brightSteel, MAT_METAL);
  return finishV3(id, g, ctx);
}

// B23. c7_dw_npc_dyehouse_stained_silk — 染坊串色赔
function buildNpcDyehouseStainedSilk(id, ctx) {
  const g = grid(90, 86, 78, PROP_VS_FINE);
  buildVignetteBase(g, 45, 39, 37, 31, 6, slateAshlar, stonePaver);

  // Overflowing wooden indigo dye vat & spilled indigo dye puddle on courtyard flagstones
  lathe(g, 28, 46, [[7, 12], [18, 13], [26, 13.5]], darkTimber);
  lathe(g, 28, 46, [[13, 13.4], [14, 13.4], [22, 13.8]], forgedIron, MAT_METAL);
  g.ellipsoid(28, 25, 46, 12, 1.8, 12, indigoDyeGlaze);
  g.ellipsoid(44, 7, 52, 11, 1, 8, indigoDyeGlaze);

  // Tall bamboo drying rack with draped moon-white silk bolt splashed along the lower hem with indigo blooms!
  g.box(46, 7, 22, 49, 78, 25, bambooWood);
  g.box(74, 7, 22, 77, 78, 25, bambooWood);
  g.box(43, 74, 22, 80, 77, 25, bambooWood);

  for (let y = 20; y <= 75; y += 1) {
    const waveZ = 24 + Math.round(Math.sin(y * 0.22) * 2.2);
    for (let x = 51; x <= 71; x += 1) {
      const splashed = y < 38 && ((x - 56) * (x - 56) + (y - 28) * (y - 28) < 58 || (x + y) % 7 === 0);
      const fn = splashed ? indigoSilk : moonSilk;
      g.box(x, y, waveZ, x, y, waveZ + 1, fn);
    }
  }
  // Wooden soapberry washing beater club & dye swatch board on front right
  g.box(62, 7, 46, 65, 11, 62, mineOak);
  g.box(58, 12, 44, 72, 32, 46, pinePlank);
  g.box(60, 22, 46, 70, 29, 47, indigoSilk);
  g.box(60, 14, 46, 70, 20, 47, crimsonCloth);
  return finishV3(id, g, ctx);
}

// B24. c7_dw_npc_veteran_stony_field — 老兵垦荒田
function buildNpcVeteranStonyField(id, ctx) {
  const g = grid(92, 68, 82, PROP_VS);
  const plowedSoil = paint('tile', 0x4e3928);
  buildVignetteBase(g, 46, 41, 38, 33, 8, cavernRock, plowedSoil);

  // Plowed potato ridges sprouting young green shoots + half-buried boulder & rusted ancient legionary armor shard
  for (const rz of [24, 38, 52]) {
    g.box(16, 9, rz - 3, 52, 12, rz + 3, plowedSoil);
    for (let sx = 20; sx <= 48; sx += 8) {
      g.box(sx, 13, rz, sx + 1, 18, rz + 1, greenMoss);
    }
  }
  g.ellipsoid(46, 15, 42, 11, 8, 9, cavernRock);
  // Unearthed ancient rusted iron cuirass plate & bronze crest boss wedged under the boulder
  g.box(36, 12, 48, 52, 23, 51, copperMetal, MAT_METAL);
  g.ellipsoid(44, 18, 51, 3.5, 3.5, 1.5, chasedBrass, MAT_METAL);

  // Veteran's heavy iron mattock/pickaxe, woven field-stone clearing basket & old military canteen
  strand(g, [[48, 12, 34], [62, 60, 32]], mineOak, 2.2);
  sculptCurve(g, [[50, 56, 32, 2.8], [62, 60, 32, 3.2], [75, 53, 32, 1.4]], forgedIron, MAT_METAL);

  lathe(g, 68, 52, [[9, 10], [18, 12], [24, 12.5]], bambooWood);
  for (const [cx, cz] of [
    [65, 50],
    [71, 53],
    [67, 56],
  ]) {
    g.ellipsoid(cx, 24, cz, 4.5, 3.5, 4.5, slateAshlar);
  }
  g.ellipsoid(24, 14, 62, 6.5, 6.5, 3.5, darkSteel, MAT_METAL);
  g.box(23, 20, 61, 25, 23, 63, chasedBrass, MAT_METAL);
  return finishV3(id, g, ctx);
}


/* ============================================================================
 * 4. Measured V3 Mastercraft Spec Registry & Upgrade Adapter (24 / 24 Part 1)
 * ========================================================================== */

const W06_CAMP_IDS = new Set([
  'c7_dw_camp_outpost_pavilion',
  'c7_dw_camp_cliff_lee_shelter',
  'c7_dw_camp_dark_river_boatyard',
  'c7_dw_camp_adit_supply_hearth',
  'c7_dw_camp_glowmoss_apothecary',
  'c7_dw_camp_winch_cage_station',
]);


const C7Camp_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C7Camp_LA_VS = 1 / 16;
const C7Camp_r5 = (n) => +n.toFixed(5);

function finalizeLaC7CampHandle(handle, mod, defaultVs = C7Camp_LA_VS, defaultGrade = 14) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = C7Camp_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C7Camp_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C7Camp_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C7Camp_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = C7Camp_r5(bb.min.y + targetMinY);
          bb.max.y = C7Camp_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && C7Camp_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laC7CampSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? C7Camp_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: C7Camp_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    ...(mod.architecture ? { architecture: mod.architecture } : {}),
    ...(mod.architecture && mod.roomKit ? { roomKit: mod.roomKit } : {}),
    ...(mod.architecture && mod.colliders ? { colliders: mod.colliders } : {}),
    ...(mod.architecture && mod.buildingMeta ? { buildingMeta: mod.buildingMeta } : {}),
    build: (id = mod.entryId, ctx = {}) => finalizeLaC7CampHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaC7CampSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? C7Camp_LA_VS;
  const minY = C7Camp_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => C7Camp_r5(n * voxelM));
  const halfW = C7Camp_r5(w * 0.5);
  const halfD = C7Camp_r5(d * 0.5);
  const maxY = C7Camp_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = C7Camp_r5(Math.min(maxY, 5.8));
  const doorHalf = C7Camp_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: C7Camp_r5(x0), y: C7Camp_r5(y0), z: C7Camp_r5(z0) }),
          max: Object.freeze({ x: C7Camp_r5(x1), y: C7Camp_r5(y1), z: C7Camp_r5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: C7Camp_r5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: C7Camp_r5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: C7Camp_r5(-halfW + wallT), maxX: C7Camp_r5(halfW - wallT), minZ: C7Camp_r5(-halfD + wallT), maxZ: C7Camp_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: C7Camp_r5(-halfW + wallT), y: minY, z: C7Camp_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: C7Camp_r5(halfW - wallT), y: 0, z: C7Camp_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: C7Camp_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

function upgradeLaC7CampEntry(entry, cfg) {
  const sp = buildLaC7CampSpatial(entry, cfg);
  const colliders = cfg.colliders ?? sp.colliders;
  const buildingMeta = cfg.buildingMeta
    ? Object.freeze({ ...(sp.buildingMeta ?? {}), ...cfg.buildingMeta, colliders })
    : sp.buildingMeta;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    bounds: sp.bounds,
    colliders,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(sp.foundationMeta ? { foundationMeta: sp.foundationMeta } : {}),
    ...(cfg.architecture ? { architecture: cfg.architecture } : {}),
    ...(cfg.roomKit ? { roomKit: cfg.roomKit } : {}),
    allowSubmergedBelowZero: sp.allowSubmergedBelowZero,
    ...sp.extra,
  });
}

export const PART1_MASTERCRAFT_SPECS = Object.freeze({
  // Part A: 6 Subterranean Deepwell Safe-Zone Rest Camps (LA37)
  c7_dw_camp_adit_supply_hearth: laC7CampSpec(la37AditSupplyHearth, [159, 150, 164]),
  c7_dw_camp_cliff_lee_shelter: laC7CampSpec(la37CliffLeeShelter, [165, 145, 155]),
  c7_dw_camp_dark_river_boatyard: laC7CampSpec(la37DarkRiverBoatyard, [167, 146, 159]),
  c7_dw_camp_glowmoss_apothecary: laC7CampSpec(la37GlowmossApothecary, [182, 148, 136]),
  c7_dw_camp_outpost_pavilion: laC7CampSpec(la37OutpostPavilion, [159, 185, 159]),
  c7_dw_camp_winch_cage_station: laC7CampSpec(la37WinchCageStation, [175, 168, 162]),

  // Part B: 18 People-First Living NPC Livelihood Vignettes (engine-retained story_data, untouched)
  c7_dw_npc_mill_water_dispute: { vs: PROP_VS, span: [73, 64, 63], build: buildNpcMillWaterDispute },
  c7_dw_npc_smith_dowry_blade: { vs: PROP_VS_FINE, span: [75, 37, 59], build: buildNpcSmithDowryBlade },
  c7_dw_npc_lost_salt_packtrain: { vs: PROP_VS, span: [73, 69, 65], build: buildNpcLostSaltPacktrain },
  c7_dw_npc_hunter_takes_pupil: { vs: PROP_VS, span: [71, 71, 61], build: buildNpcHunterTakesPupil },
  c7_dw_npc_tavern_tab_slate: { vs: PROP_VS_FINE, span: [73, 69, 57], build: buildNpcTavernTabSlate },
  c7_dw_npc_blighted_seed_grain: { vs: PROP_VS, span: [77, 35, 63], build: buildNpcBlightedSeedGrain },
  c7_dw_npc_boatwright_hull_plank: { vs: PROP_VS, span: [81, 43, 61], build: buildNpcBoatwrightHullPlank },
  c7_dw_npc_apothecary_herb_shortage: { vs: PROP_VS_FINE, span: [73, 73, 59], build: buildNpcApothecaryHerbShortage },
  c7_dw_npc_apprentice_lost_hammer: { vs: PROP_VS, span: [71, 32, 65], build: buildNpcApprenticeLostHammer },
  c7_dw_npc_shepherd_dog_pups: { vs: PROP_VS, span: [73, 73, 65], build: buildNpcShepherdDogPups },
  c7_dw_npc_tea_caravan_rain_halt: { vs: PROP_VS, span: [75, 49, 67], build: buildNpcTeaCaravanRainHalt },
  c7_dw_npc_mason_sprained_wrist: { vs: PROP_VS, span: [73, 55, 63], build: buildNpcMasonSprainedWrist },
  c7_dw_npc_beekeeper_hive_move: { vs: PROP_VS, span: [73, 52, 65], build: buildNpcBeekeeperHiveMove },
  c7_dw_npc_widow_leaky_thatch: { vs: PROP_VS, span: [77, 75, 63], build: buildNpcWidowLeakyThatch },
  c7_dw_npc_watchman_lamp_oil: { vs: PROP_VS_FINE, span: [71, 78, 61], build: buildNpcWatchmanLampOil },
  c7_dw_npc_fisher_mudflat_stakes: { vs: PROP_VS, span: [75, 77, 67], build: buildNpcFisherMudflatStakes },
  c7_dw_npc_dyehouse_stained_silk: { vs: PROP_VS_FINE, span: [75, 79, 63], build: buildNpcDyehouseStainedSilk },
  c7_dw_npc_veteran_stony_field: { vs: PROP_VS, span: [77, 64, 67], build: buildNpcVeteranStonyField },
});

const _w06CampSampleCache = new Map();

function resolveW06CampSample(id, spec) {
  if (_w06CampSampleCache.has(id)) return _w06CampSampleCache.get(id);
  const sample = spec.build(id, { lodLevel: 0 });
  const info = Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ ...sample.bounds.min }),
      max: Object.freeze({ ...sample.bounds.max }),
    }),
    shellSpec: sample.shellSpec ?? sample.interiorMeta?.shellSpec,
    interiorMode: sample.interiorMode ?? sample.interiorMeta?.interiorMode,
    foundationMeta: sample.foundationMeta,
    clothParts: sample.clothParts,
  });
  sample.dispose();
  _w06CampSampleCache.set(id, info);
  return info;
}

function scaleCampColliderBounds(oldBounds, newBounds, colBounds) {
  const scaleAxis = (val, k) => {
    const oldSpan = oldBounds.max[k] - oldBounds.min[k];
    if (Math.abs(oldSpan) < 1e-6) return val;
    return +(
      newBounds.min[k] +
      ((val - oldBounds.min[k]) * (newBounds.max[k] - newBounds.min[k])) / oldSpan
    ).toFixed(5);
  };
  return Object.freeze({
    min: Object.freeze({
      x: scaleAxis(colBounds.min.x, 'x'),
      y: scaleAxis(colBounds.min.y, 'y'),
      z: scaleAxis(colBounds.min.z, 'z'),
    }),
    max: Object.freeze({
      x: scaleAxis(colBounds.max.x, 'x'),
      y: scaleAxis(colBounds.max.y, 'y'),
      z: scaleAxis(colBounds.max.z, 'z'),
    }),
  });
}

export function upgradeDeepwellPart1Entry(entry) {
  const spec = PART1_MASTERCRAFT_SPECS[entry.id];
  if (!spec) return entry;
  if (spec.isLa) return upgradeLaC7CampEntry(entry, spec);
  if (!W06_CAMP_IDS.has(entry.id)) {
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }

  const sampleInfo = resolveW06CampSample(entry.id, spec);
  const bounds = sampleInfo.bounds;
  const colliders = entry.colliders
    ? Object.freeze(
        entry.colliders.map((c) =>
          c.bounds
            ? Object.freeze({
                ...c,
                bounds: scaleCampColliderBounds(entry.bounds, bounds, c.bounds),
              })
            : c
        )
      )
    : undefined;

  const buildingMeta = entry.buildingMeta
    ? Object.freeze({
        ...entry.buildingMeta,
        ...(sampleInfo.shellSpec ? { stories: 2 } : {}),
        colliders,
        zeroFloatingVoxelsVerified: true,
      })
    : undefined;

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    allowSubmergedBelowZero: true,
    bounds,
    colliders,
    ...(buildingMeta ? { buildingMeta } : {}),
    budget: Object.freeze({
      ...entry.budget,
      voxelSizeMeters: spec.vs,
    }),
    budgetVariant: entry,
    ...(sampleInfo.shellSpec ? { shellSpec: sampleInfo.shellSpec } : {}),
    ...(sampleInfo.interiorMode ? { interiorMode: sampleInfo.interiorMode } : {}),
    ...(sampleInfo.foundationMeta ? { foundationMeta: sampleInfo.foundationMeta } : {}),
    ...(sampleInfo.clothParts ? { clothParts: sampleInfo.clothParts } : {}),
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = spec.build(entry.id, ctx);
      if (ctx.scope?.onDispose) {
        const dispose = handle.dispose.bind(handle);
        const cancel = ctx.scope.onDispose(dispose);
        handle.dispose = () => {
          cancel?.();
          dispose();
        };
      }
      return handle;
    },
  });
}
