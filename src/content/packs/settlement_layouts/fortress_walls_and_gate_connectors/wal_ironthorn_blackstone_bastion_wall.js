/**
 * @file src/content/packs/settlement_layouts/fortress_walls_and_gate_connectors/wal_ironthorn_blackstone_bastion_wall.js
 * Ironthorn Blackstone Bastion Wall (`alpine_frost_ridge`, `marches_ironthorn`).
 *
 * Sculpted at VS = 0.05m (8.00m W x 6.60m H x 4.80m D -> 160 x 132 x 96 vox):
 * - Snow-mantled dark-granite & blackstone fortified border curtain wall (z=[40..83])
 *   with flush -X/+X modular end connectors & walkable parapet deck (topY=3.60m)
 * - Projecting machicolated timber hoarding gallery cantilevered above the gate on stepped
 *   granite corbels & 2x2 diagonal oak knee-braces, capped by a steep snow-mantled slate roof
 *   and solid tapering hanging icicles (`ice`)
 * - Iron-bound arched postern gate (honest unobstructed 1.60m W x 2.30m H clear passage)
 *   with folded riveted oak double doors & forged iron crest band
 * - Mounted heraldic wall shields with brass bosses, stacked coopered arrow barrels on the
 *   rampart deck, warm blazing watch-brazier (`emissive_rune`), gate torch sconces, interior
 *   access stair with vaulted firewood alcove, wind-drifted snow, and frost-dusted pine boughs
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CONNECTOR_PROFILE,
  VOXEL_SIZE_METERS,
  WALL_GRID,
  drawArrowBarrel,
  drawArrowSlit,
  drawCourtyardAccessStair,
  drawCrate,
  drawIcicle,
  drawWallBanner,
  drawWallLantern,
  drawWatchBrazier,
  fillBox,
  finishFortWallHandle,
  hash2,
  hash3,
  lerpColorHex,
  pinFootprintBounds,
  shadeColorHex,
  tintHeight,
} from './fortwall_helpers.js';

export const entryId = 'wal_ironthorn_blackstone_bastion_wall';
export { VOXEL_SIZE_METERS, CONNECTOR_PROFILE };
export const BIOME_ID = 'alpine_frost_ridge';
export const ATLAS_BELT_ID = 'snow_divide';
export const POLITY_ID = 'marches_ironthorn';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox clear postern gate passage
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'snow',
  'ice',
  'foliage',
  'emissive_rune',
]);

// Honest unobstructed postern gate probe (x=[68..99] = 32 vox = 1.60m, y=[4..49] = 46 vox = 2.30m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 3,
  xMinOff: -16, // 84 - 16 = 68
  xMaxOff: 15, // 84 + 15 = 99
  minClearHeightVox: 46, // y = 4..49 completely open
  zMinOff: -48, // z = 4..99 full passage
  zMaxOff: 47,
});

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: 'span_ironthorn_postern_passage',
    kind: 'hallway',
    walkable: true,
    bounds: Object.freeze({ min: { x: -0.8, y: 0.2, z: -2.4 }, max: { x: 0.8, y: 0.2, z: 2.4 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_ironthorn_courtyard_apron',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -3.8, y: 0.2, z: -2.4 }, max: { x: 3.8, y: 0.2, z: -0.6 } }),
    topY: 0.2,
  }),
  Object.freeze({
    id: 'span_ironthorn_rampart_walkway',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -0.4 }, max: { x: 4.0, y: 3.6, z: 1.3 } }),
    topY: 3.6,
  }),
  Object.freeze({
    id: 'span_ironthorn_stair_landing',
    kind: 'platform',
    walkable: true,
    bounds: Object.freeze({ min: { x: -4.0, y: 3.6, z: -1.7 }, max: { x: -3.5, y: 3.6, z: -0.6 } }),
    topY: 3.6,
  }),
]);

function drawWallShield(g, scx, scy, wallZ, dirZ, radius, bodyFn, rimFn, bossFn, bodyMat = 'iron') {
  const zBack = wallZ + dirZ;
  const zFace = wallZ + dirZ * 2;
  const ri = Math.ceil(radius);
  for (let dy = -ri; dy <= ri; dy += 1) {
    for (let dx = -ri; dx <= ri; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > radius) continue;
      if (dist >= radius - 1.05) {
        g.set(scx + dx, scy + dy, zBack, rimFn(scx + dx, scy + dy, zBack), 'iron');
        g.set(scx + dx, scy + dy, zFace, rimFn(scx + dx, scy + dy, zFace), 'iron');
      } else {
        g.set(scx + dx, scy + dy, zBack, bodyFn(scx + dx, scy + dy, zBack), bodyMat);
        // Subtle crisp iron cross + raised central brass boss so shield field pops!
        const isCross = (dx === 0 || dy === 0) && dist <= radius - 1.5;
        g.set(scx + dx, scy + dy, zFace, isCross ? rimFn(scx + dx, scy + dy, zFace) : bodyFn(scx + dx, scy + dy, zFace), isCross ? 'iron' : bodyMat);
      }
      if (dist <= 1.5) {
        g.set(scx + dx, scy + dy, zFace, bossFn(scx + dx, scy + dy, zFace), 'brass');
      }
    }
  }
}

function buildGrid() {
  const { dimX, dimZ, cx, cz, xMin, xMax, zMin, zMax, coreZ0, coreZ1, floorTopVox, parapetDeckTopVox } = WALL_GRID;
  const dimY = 140; // yMax = 131 -> 132 vox = 6.60m H (even min 0, odd max 131)
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal procedural painters (canonical paint() styles only)
  const graniteXY = paint('ashlar', 0x3b424c, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.1 });
  const graniteZY = paint('ashlar', 0x353c45, { plane: 'zy', courseH: 5, blockW: 11, variance: 0.1 });
  const graniteXZ = paint('ashlar', 0x474f5a, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.1 });
  const blackRubble = paint('ashlar', 0x2c323a, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.12 });
  const graniteTrim = paint('ashlar', 0x5d6673, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
  const hoardWood = paint('timber', 0x573b26, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.1 });
  const darkOak = paint('timber', 0x3d2818, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.09 });
  const slateRoof = paint('tile', 0x29333e, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 });
  const ironPaint = paint('metal', 0x272c34, { variance: 0.09 });
  const forgedPaint = paint('metal', 0x505866, { variance: 0.1 });
  const brassPaint = paint('metal', 0xb68b38, { variance: 0.08 });
  const bannerFabric = paint('silk', 0x7b1e26, { variance: 0.08 });
  const slateShield = paint('metal', 0x364454, { variance: 0.08 });
  const snowPaint = (x, y, z) => lerpColorHex(0xd6e1ee, 0xeef4fa, hash3(x >> 1, y, z >> 1, 509));
  const icePaint = (x, y, z) => lerpColorHex(0x88bedc, 0xc3e4f6, hash3(x, y, z, 521));
  const pineLeaf = (x, y, z) => lerpColorHex(0x284336, 0x3f644d, hash3(x >> 1, y >> 1, z >> 1, 541));
  const fireCore = (x, y, z) => lerpColorHex(0xff6b22, 0xffaa36, hash3(x, y, z, 557));
  const fireTip = (x, y, z) => lerpColorHex(0xffbb44, 0xffe484, hash3(x, y, z, 563));
  const wallCol = (x, y, z) => tintHeight(graniteXY(x, y, z), y, 0, 108, 0.85, 1.06);
  const sideCol = (x, y, z) => tintHeight(graniteZY(x, y, z), y, 0, 108, 0.85, 1.04);
  const baseCol = (x, y, z) => tintHeight(blackRubble(x, y, z), y, 0, 18, 0.8, 1.0);

  // 1) Full-footprint grounded granite base & apron (y=0..3, even-odd anchored)
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, baseCol, 'stone');
  fillBox(g, xMin, 2, zMin + 1, xMax, floorTopVox, zMax - 1, graniteXZ, 'stone');
  fillBox(g, xMin, 0, zMax - 3, xMax, floorTopVox, zMax, baseCol, 'ashlar');
  fillBox(g, xMin, 0, zMin, xMax, floorTopVox, zMin + 3, baseCol, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, baseCol, 'stone');

  // 2) Flush modular blackstone curtain wall core (z=[40..83], parapet topY=3.60m)
  fillBox(g, xMin, 0, coreZ0, xMax, parapetDeckTopVox - 3, coreZ1, wallCol, 'ashlar');
  fillBox(g, xMin, 0, coreZ0, xMin + 2, parapetDeckTopVox, coreZ1, sideCol, 'ashlar');
  fillBox(g, xMax - 2, 0, coreZ0, xMax, parapetDeckTopVox, coreZ1, sideCol, 'ashlar');
  fillBox(g, xMin, parapetDeckTopVox - 2, coreZ0 + 1, xMax, parapetDeckTopVox, coreZ1 - 1, graniteXZ, 'ashlar');

  // Heavy battered dark-basalt plinth along exterior (+Z) and courtyard (-Z)
  fillBox(g, xMin, 0, coreZ1 + 1, xMax, 8, coreZ1 + 7, baseCol, 'stone');
  fillBox(g, xMin, 9, coreZ1 + 1, xMax, 14, coreZ1 + 5, baseCol, 'ashlar');
  fillBox(g, xMin, 15, coreZ1 + 1, xMax, 17, coreZ1 + 3, graniteTrim, 'ashlar');
  fillBox(g, xMin, 0, coreZ0 - 4, xMax, 7, coreZ0 - 1, baseCol, 'stone');
  fillBox(g, xMin, 8, coreZ0 - 2, xMax, 11, coreZ0 - 1, graniteTrim, 'ashlar');

  // 3) Flanking heavy granite buttress piers & alternating blackstone quoins
  for (const [bx0, bx1] of [[6, 13], [46, 54], [113, 121], [154, 161]]) {
    fillBox(g, bx0, 0, coreZ1 + 1, bx1, 22, coreZ1 + 8, baseCol, 'stone');
    fillBox(g, bx0, 23, coreZ1 + 1, bx1, 58, coreZ1 + 6, wallCol, 'ashlar');
    fillBox(g, bx0, 59, coreZ1 + 1, bx1, 70, coreZ1 + 4, graniteTrim, 'ashlar');
    // Iron tie-rod braces pinned onto upper buttress face
    fillBox(g, bx0 + 2, 42, coreZ1 + 7, bx1 - 2, 43, coreZ1 + 7, ironPaint, 'iron');
    fillBox(g, Math.round((bx0 + bx1) * 0.5), 40, coreZ1 + 7, Math.round((bx0 + bx1) * 0.5) + 1, 45, coreZ1 + 7, ironPaint, 'iron');
    // Wind-drifted snow cap on buttress setback ledges
    fillBox(g, bx0, 23, coreZ1 + 7, bx1, 24, coreZ1 + 8, snowPaint, 'snow');
    fillBox(g, bx0, 59, coreZ1 + 5, bx1, 60, coreZ1 + 6, snowPaint, 'snow');
  }
  for (let y = 18; y <= 66; y += 6) {
    const qLen = (Math.floor(y / 6) & 1) === 0 ? 5 : 3;
    fillBox(g, xMin, y, coreZ1 - 1, xMin + qLen, y + 4, coreZ1 + 1, graniteTrim, 'ashlar');
    fillBox(g, xMax - qLen, y, coreZ1 - 1, xMax, y + 4, coreZ1 + 1, graniteTrim, 'ashlar');
  }

  // 4) Flanking curtain-wall battlements with forged-iron chevaux spikes & snow mantles
  fillBox(g, xMin, 72, coreZ1 + 1, 57, 83, coreZ1 + 4, wallCol, 'ashlar');
  fillBox(g, 110, 72, coreZ1 + 1, xMax, 83, coreZ1 + 4, wallCol, 'ashlar');
  const merlons = [[6, 14], [22, 30], [38, 46], [121, 129], [137, 145], [153, 161]];
  for (const [mx0, mx1] of merlons) {
    fillBox(g, mx0, 84, coreZ1 + 1, mx1, 95, coreZ1 + 4, wallCol, 'ashlar');
    fillBox(g, mx0 - 1, 96, coreZ1, mx1 + 1, 97, coreZ1 + 5, graniteTrim, 'ashlar');
    // Crisp wind-drifted snow blanket crowning each merlon
    fillBox(g, mx0 - 1, 98, coreZ1, mx1 + 1, 99, coreZ1 + 4, snowPaint, 'snow');
    // Forged iron crenellation spear spikes tucked at merlon edges (2x2 thick!)
    fillBox(g, mx0 + 3, 98, coreZ1 + 2, mx0 + 4, 102, coreZ1 + 3, forgedPaint, 'forged_metal');
    fillBox(g, mx0 + 3, 103, coreZ1 + 2, mx0 + 4, 104, coreZ1 + 3, ironPaint, 'iron');
  }
  // Courtyard low parapet wall (leaving x=[4..13] open for rampart stair landing!)
  fillBox(g, 14, 72, coreZ0, 57, 82, coreZ0 + 2, wallCol, 'ashlar');
  fillBox(g, 14, 83, coreZ0 - 1, 57, 84, coreZ0 + 3, graniteTrim, 'ashlar');
  fillBox(g, 110, 72, coreZ0, xMax, 82, coreZ0 + 2, wallCol, 'ashlar');
  fillBox(g, 110, 83, coreZ0 - 1, xMax, 84, coreZ0 + 3, graniteTrim, 'ashlar');

  // 5) Projecting Machicolated Timber Hoarding Gallery cantilevered above Gatehouse (x=[56..111])
  // Massive stepped granite corbel brackets rising out of flanking wall piers
  const corbelXs = [58, 66, 74, 92, 100, 108];
  for (const bx of corbelXs) {
    fillBox(g, bx - 1, 58, coreZ1 + 1, bx + 2, 62, coreZ1 + 4, graniteTrim, 'ashlar');
    fillBox(g, bx - 1, 63, coreZ1 + 1, bx + 2, 66, coreZ1 + 7, graniteTrim, 'ashlar');
    fillBox(g, bx - 1, 67, coreZ1 + 1, bx + 2, 70, coreZ1 + 11, graniteTrim, 'ashlar');
    // Solid 2x2 diagonal oak knee braces locking hoarding floor safely to wall masonry
    fillBox(g, bx, 66, coreZ1 + 7, bx + 1, 71, coreZ1 + 10, darkOak, 'timber');
    fillBox(g, bx, 61, coreZ1 + 4, bx + 1, 66, coreZ1 + 7, darkOak, 'timber');
    // Solid hanging icicle anchored beneath corbel lip (2x2 root -> LOD1 safe!)
    if (bx !== 74 && bx !== 92) {
      drawIcicle(g, bx, 66, coreZ1 + 9, 6 + Math.floor(hash2(bx, 13, 601) * 5), icePaint);
    }
  }
  // Machicolated floor beam frame (with real dark recessed drop-slot gaps between corbels!)
  fillBox(g, 56, 71, coreZ0 - 2, 111, 74, coreZ1 + 12, darkOak, 'timber');
  fillBox(g, 57, 74, coreZ0 - 1, 110, 74, coreZ1 + 10, graniteXZ, 'ashlar');
  // Timber hoarding vertical walls enclosing rampart watch chamber
  fillBox(g, 56, 75, coreZ1 + 10, 111, 103, coreZ1 + 12, hoardWood, 'timber'); // front outer
  fillBox(g, 56, 75, coreZ0 - 2, 111, 103, coreZ0, hoardWood, 'timber'); // courtyard wall
  fillBox(g, 56, 75, coreZ0 - 2, 58, 103, coreZ1 + 12, darkOak, 'timber'); // west end
  fillBox(g, 109, 75, coreZ0 - 2, 111, 103, coreZ1 + 12, darkOak, 'timber'); // east end
  // Corner structural framing posts & iron strap bands
  for (const px of [56, 68, 82, 96, 109]) {
    fillBox(g, px, 74, coreZ1 + 11, px + 2, 104, coreZ1 + 13, darkOak, 'timber');
    fillBox(g, px, 74, coreZ0 - 3, px + 2, 104, coreZ0 - 1, darkOak, 'timber');
  }
  fillBox(g, 56, 88, coreZ1 + 13, 111, 89, coreZ1 + 13, ironPaint, 'iron');
  // Hollow out hoarding interior cleanly above the rampart walkway so sentries walk right through!
  g.clearBox(59, parapetDeckTopVox + 1, coreZ0 + 1, 108, 102, coreZ1 + 9);
  fillBox(g, 59, parapetDeckTopVox - 2, coreZ0 + 1, 108, parapetDeckTopVox, coreZ1 + 9, graniteXZ, 'ashlar');
  // Open arched gallery pass-through doorways on west (x=56..58) & east (x=109..111) walls!
  g.clearBox(55, parapetDeckTopVox + 1, coreZ0 + 6, 59, 96, coreZ1 - 6);
  g.clearBox(108, parapetDeckTopVox + 1, coreZ0 + 6, 112, 96, coreZ1 - 6);
  // Shuttered crossbow firing slits across exterior & courtyard hoarding faces
  for (const sx of [63, 75, 90, 103]) {
    g.clearBox(sx, 83, coreZ1 + 9, sx + 3, 93, coreZ1 + 14);
    fillBox(g, sx - 1, 82, coreZ1 + 11, sx + 4, 82, coreZ1 + 14, darkOak, 'timber'); // sill
    fillBox(g, sx - 1, 94, coreZ1 + 11, sx + 4, 96, coreZ1 + 14, darkOak, 'timber'); // propped wood shutter!
    g.clearBox(sx, 83, coreZ0 - 4, sx + 3, 93, coreZ0 + 1);
  }
  // Steep snow-mantled dark-slate gable roof spanning x=[54..113], peaking cleanly at y=131 (6.60m H)
  const roofPeakZ = Math.round((coreZ0 + coreZ1 + 10) * 0.5); // ~66
  for (let ry = 0; ry <= 24; ry += 1) {
    const zSpan = Math.max(0, Math.round(30 - ry * 1.25));
    const y = 104 + ry;
    const z0R = roofPeakZ - zSpan;
    const z1R = roofPeakZ + zSpan;
    // Solid outer shell roof courses (4 vox thick so zero cracks & zero light leaks)
    fillBox(g, 54, y, z0R, 113, y, Math.min(z0R + 3, z1R), slateRoof, 'tile');
    fillBox(g, 54, y, Math.max(z1R - 3, z0R), 113, y, z1R, slateRoof, 'tile');
    // Organic contiguous snow-drift blanket on upper outer slope skin (no barcode stripes!)
    if (ry >= 5 && ry <= 23) {
      for (let sx = 54; sx <= 113; sx += 1) {
        const driftEdge = 5 + Math.floor(Math.sin(sx * 0.21) * 2.2 + hash2(sx >> 2, 19, 619) * 3.0);
        if (ry >= driftEdge) {
          g.set(sx, y, z0R, snowPaint(sx, y, z0R), 'snow');
          g.set(sx, y, z1R, snowPaint(sx, y, z1R), 'snow');
        }
      }
    }
    // Timber gable end triangles at x=56..58 and x=109..111
    fillBox(g, 56, y, z0R + 2, 58, y, z1R - 2, hoardWood, 'timber');
    fillBox(g, 109, y, z0R + 2, 111, y, z1R - 2, hoardWood, 'timber');
  }
  // Exposed gable truss tie-beams & kingposts crowning open side hoarding doorways!
  for (const gx of [56, 109]) {
    fillBox(g, gx, 98, coreZ0 - 2, gx + 2, 101, coreZ1 + 12, darkOak, 'timber');
    fillBox(g, gx, 101, roofPeakZ - 2, gx + 2, 124, roofPeakZ + 2, darkOak, 'timber');
  }
  // Heavy iron ridge spine & even-odd aligned finials peaking at y=130..131 (0.00% drift!)
  fillBox(g, 53, 128, roofPeakZ - 1, 114, 129, roofPeakZ + 1, ironPaint, 'iron');
  fillBox(g, 55, 130, roofPeakZ - 1, 56, 131, roofPeakZ, forgedPaint, 'forged_metal');
  fillBox(g, 83, 130, roofPeakZ - 1, 84, 131, roofPeakZ, forgedPaint, 'forged_metal');
  fillBox(g, 111, 130, roofPeakZ - 1, 112, 131, roofPeakZ, forgedPaint, 'forged_metal');
  // Hanging icicles anchored along projecting hoarding eave!
  for (let ix = 59; ix <= 108; ix += 9) {
    drawIcicle(g, ix, 103, coreZ1 + 12, 6 + Math.floor(hash2(ix, 27, 613) * 5), icePaint);
  }

  // 6) Carve Arched Iron-Bound Postern Gate (honest 1.60m W x 2.30m H clear passage!)
  const gateCx = 83.5;
  const gateHalf = 16; // x=[68..99] = 32 vox = 1.60m
  const archPeak = 57;
  g.clearBox(68, floorTopVox + 1, coreZ0 - 4, 99, 49, coreZ1 + 9);
  for (let y = 50; y <= archPeak; y += 1) {
    const t = (y - 49) / (archPeak - 49);
    const half = Math.floor(gateHalf * Math.sqrt(Math.max(0, 1 - t * t * 0.92)));
    if (half < 1) continue;
    g.clearBox(Math.round(gateCx - half), y, coreZ0 - 4, Math.round(gateCx + half), y, coreZ1 + 9);
  }
  g.clearBox(68, floorTopVox + 1, zMin, 99, 49, zMax);

  // Heavy dark-granite & riveted-iron voussoir gate frames on exterior & courtyard sides
  for (const [zr0, zr1] of [[coreZ1 + 1, coreZ1 + 4], [coreZ0 - 2, coreZ0 - 1]]) {
    fillBox(g, 63, floorTopVox + 1, zr0, 67, 50, zr1, graniteTrim, 'ashlar');
    fillBox(g, 100, floorTopVox + 1, zr0, 104, 50, zr1, graniteTrim, 'ashlar');
    for (let y = 48; y <= archPeak + 3; y += 1) {
      const t = Math.max(0, (y - 49) / (archPeak - 49));
      const inH = y <= archPeak ? Math.floor(gateHalf * Math.sqrt(Math.max(0, 1 - t * t * 0.92))) : -1;
      const outT = Math.max(0, (y - 49) / (archPeak + 3 - 49));
      const outH = Math.floor((gateHalf + 4) * Math.sqrt(Math.max(0, 1 - outT * outT * 0.9)));
      for (let x = Math.round(gateCx - outH); x <= Math.round(gateCx + outH); x += 1) {
        if (Math.abs(x - gateCx) <= inH && y <= archPeak) continue;
        fillBox(g, x, y, zr0, x, y, zr1, graniteTrim, 'ashlar');
      }
    }
  }
  // Forged-iron keystone crest plate anchored above arch
  fillBox(g, 80, 56, coreZ1 + 4, 87, 62, coreZ1 + 5, forgedPaint, 'forged_metal');
  fillBox(g, 82, 58, coreZ1 + 6, 85, 60, coreZ1 + 6, brassPaint, 'brass');

  // Heavy iron-bound oak postern doors swung flush open into inner wall jambs
  for (const dx of [67, 100]) {
    fillBox(g, dx, floorTopVox + 1, coreZ0 + 6, dx, 45, coreZ0 + 34, darkOak, 'timber');
    for (const hy of [10, 20, 30, 40]) {
      fillBox(g, dx, hy, coreZ0 + 6, dx, hy + 1, coreZ0 + 34, ironPaint, 'iron');
    }
  }
  // Flanking arrow slits on curtain wall bays
  drawArrowSlit(g, 30, 32, 48, coreZ1, 1, graniteTrim, 'ashlar');
  drawArrowSlit(g, 137, 32, 48, coreZ1, 1, graniteTrim, 'ashlar');

  // 7) Mounted heraldic wall shields with brass bosses on exterior flanks & hoarding
  drawWallShield(g, 20, 46, coreZ1, 1, 5.2, slateShield, ironPaint, brassPaint, 'iron');
  drawWallShield(g, 40, 46, coreZ1, 1, 5.2, bannerFabric, ironPaint, brassPaint, 'fabric');
  drawWallShield(g, 127, 46, coreZ1, 1, 5.2, bannerFabric, ironPaint, brassPaint, 'fabric');
  drawWallShield(g, 147, 46, coreZ1, 1, 5.2, slateShield, ironPaint, brassPaint, 'iron');
  // Small round shields flanking center of hoarding facade
  drawWallShield(g, 83, 88, coreZ1 + 12, 1, 4.2, slateShield, forgedPaint, brassPaint, 'iron');

  // Hanging crimson & slate war banners beside buttresses
  drawWallBanner(g, 50, 56, coreZ1 + 6, 1, 3, 22, bannerFabric, forgedPaint, ironPaint, 'fabric', 'forged_metal', 'iron');
  drawWallBanner(g, 117, 56, coreZ1 + 6, 1, 3, 22, bannerFabric, forgedPaint, ironPaint, 'fabric', 'forged_metal', 'iron');

  // 8) Stacked coopered arrow barrels on rampart deck + blazing watch-brazier (`emissive_rune`)
  drawArrowBarrel(g, 26, parapetDeckTopVox + 1, coreZ1 - 6, darkOak, ironPaint, 'iron', hoardWood, bannerFabric);
  drawArrowBarrel(g, 34, parapetDeckTopVox + 1, coreZ1 - 6, darkOak, ironPaint, 'iron', hoardWood, bannerFabric);
  drawArrowBarrel(g, 134, parapetDeckTopVox + 1, coreZ1 - 6, darkOak, ironPaint, 'iron', hoardWood, bannerFabric);
  drawArrowBarrel(g, 142, parapetDeckTopVox + 1, coreZ1 - 6, darkOak, ironPaint, 'iron', hoardWood, bannerFabric);
  // Warm blazing watch-braziers on east rampart deck & west stair landing edge
  drawWatchBrazier(g, 152, parapetDeckTopVox + 1, coreZ1 - 9, ironPaint, 'iron', fireCore, fireTip, 3.1);
  drawWatchBrazier(g, 47, parapetDeckTopVox + 1, coreZ1 - 9, ironPaint, 'iron', fireCore, fireTip, 3.0);

  // Exterior & courtyard gate torch lanterns (`emissive_rune`)
  drawWallLantern(g, 60, 34, coreZ1 + 2, 1, { bracketFn: ironPaint, capFn: forgedPaint, capMat: 'forged_metal', glowFn: fireTip, armLen: 4, coreH: 5 });
  drawWallLantern(g, 107, 34, coreZ1 + 2, 1, { bracketFn: ironPaint, capFn: forgedPaint, capMat: 'forged_metal', glowFn: fireTip, armLen: 4, coreH: 5 });
  drawWallLantern(g, 60, 34, coreZ0 - 1, -1, { bracketFn: ironPaint, capFn: forgedPaint, capMat: 'forged_metal', glowFn: fireTip, armLen: 4, coreH: 5 });
  drawWallLantern(g, 107, 34, coreZ0 - 1, -1, { bracketFn: ironPaint, capFn: forgedPaint, capMat: 'forged_metal', glowFn: fireTip, armLen: 4, coreH: 5 });

  // 9) Interior courtyard stone access stair (x=61->14, flush landing x=4..13)
  drawCourtyardAccessStair(g, {
    xLanding0: 4,
    xLanding1: 13,
    xStepStart: 61,
    z0: 18,
    z1: coreZ0 - 1,
    yFloorTop: floorTopVox,
    yDeckTop: parapetDeckTopVox,
    numSteps: 17,
    wallFn: wallCol,
    treadFn: graniteXZ,
    trimFn: graniteTrim,
    railFn: wallCol,
    alcoveBackGlowFn: fireTip,
  });
  // East courtyard supply crates & stacked timber logs
  drawCrate(g, 114, floorTopVox + 1, 25, 125, floorTopVox + 10, 36, hoardWood, darkOak, ironPaint, 'iron');
  fillBox(g, 129, floorTopVox + 1, 28, 148, floorTopVox + 6, 36, darkOak, 'timber');
  fillBox(g, 131, floorTopVox + 7, 29, 146, floorTopVox + 10, 35, darkOak, 'timber');
  fillBox(g, 131, floorTopVox + 11, 29, 146, floorTopVox + 12, 35, snowPaint, 'snow');

  // 10) Wind-drifted snow banks along plinth edges, rampart corners & pine boughs
  for (let x = xMin + 2; x <= xMax - 2; x += 1) {
    if (x >= 63 && x <= 104) continue; // clear snow from main gate carriageway approach!
    const h = 1 + Math.floor(hash2(x >> 2, 71, 641) * 3);
    fillBox(g, x, floorTopVox + 1, coreZ1 + 6, x, floorTopVox + h, coreZ1 + 8, snowPaint, 'snow');
    if (hash2(x >> 2, 13, 647) > 0.4) {
      fillBox(g, x, floorTopVox + 1, zMin + 1, x, floorTopVox + 1, zMin + 4, snowPaint, 'snow');
    }
  }
  // Rampart walkway corner snow drifts (flush against wall edges, center remains walkable)
  fillBox(g, xMin + 1, parapetDeckTopVox + 1, coreZ1 - 2, 42, parapetDeckTopVox + 2, coreZ1, snowPaint, 'snow');
  fillBox(g, 120, parapetDeckTopVox + 1, coreZ1 - 2, xMax - 1, parapetDeckTopVox + 2, coreZ1, snowPaint, 'snow');
  // Frost-dusted alpine juniper/pine boughs clustered solidly against exterior plinth ends
  for (const [px0, px1] of [[15, 23], [142, 150]]) {
    for (let x = px0; x <= px1; x += 1) {
      const h = 3 + Math.floor(hash2(x >> 1, 88, 661) * 6);
      fillBox(g, x, floorTopVox + 1, coreZ1 + 7, x, floorTopVox + h, coreZ1 + 9, pineLeaf, 'foliage');
      if (hash2(x, 12, 673) > 0.45) {
        fillBox(g, x, floorTopVox + h + 1, coreZ1 + 7, x, floorTopVox + h + 1, coreZ1 + 9, snowPaint, 'snow');
      }
    }
  }

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishFortWallHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    connectorProfile: CONNECTOR_PROFILE,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '铁棘黑石棱堡城垣',
  nameEn: 'Ironthorn Blackstone Bastion Wall',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  connectorProfile: CONNECTOR_PROFILE,
  doorProbe: DOOR_PROBE,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
