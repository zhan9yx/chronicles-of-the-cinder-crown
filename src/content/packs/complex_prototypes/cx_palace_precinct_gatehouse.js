/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_gatehouse.js
 * Pack: pack_cx_complex_prototypes
 * Imperial palace upper gatehouse winch-chamber story (8m x 4m x 8m, stackable four-story
 * fortress gatehouse bay): +-X rampart-link arched guard doorways, heavy oak and wrought-iron
 * portcullis windlass mechanism over a recessed chain grate, garrison halberd-and-shield
 * weapon racks, timber inter-floor stair rising to the central +Y ceiling hatch, and a
 * fortified +Z facade with splayed narrow arrow slits, gilded heraldic lintel tablet, and
 * corbeled stone battlement merlons across three native LOD resolutions.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ID = 'cx_palace_precinct_gatehouse';

export const complexMeta = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'gatehouse',
  interfaceId: 'gatehouse',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.4, 0]),
      widthM: 2.4,
      heightM: 2.6,
      role: 'rampart_link',
    }),
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.4, 0]),
      widthM: 2.4,
      heightM: 2.6,
      role: 'rampart_link',
    }),
    Object.freeze({
      face: '+Y',
      centerM: Object.freeze([0, 4, 0]),
      widthM: 2.4,
      heightM: 0.4,
      role: 'gatehouse_stair',
    }),
  ]),
  walkSurfaces: Object.freeze(['gatehouse_winch_floor']),
});

function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function buildGatehouseLod2(g) {
  // Lean 0.25m (32x16x32) far-LOD gatehouse silhouette: preserves +-X doorways,
  // +Y hatch, +Z battlements and heraldic tablet, winch core, and 0.25m-stepped interior stair.
  g.box(0, 0, 0, 31, 0, 31, 0x6c6861, 1);
  // Side walls (-X, +X) with open 2.5m x 2.5m doorways (vz = 11..20, vy = 1..10)
  g.box(0, 1, 0, 2, 14, 30, 0xa8a194, 1);
  g.box(29, 1, 0, 31, 14, 30, 0xa8a194, 1);
  g.box(0, 1, 0, 2, 2, 30, 0x6c6861, 1);
  g.box(29, 1, 0, 31, 2, 30, 0x6c6861, 1);
  g.clearBox(0, 1, 11, 2, 10, 20);
  g.clearBox(29, 1, 11, 31, 10, 20);
  g.box(0, 11, 10, 2, 11, 21, 0x422a19, 1);
  g.box(29, 11, 10, 31, 11, 21, 0x422a19, 1);
  // Rear courtyard wall (-Z) with twin windows
  g.box(0, 1, 0, 31, 14, 2, 0xa8a194, 1);
  g.clearBox(5, 5, 0, 8, 9, 2);
  g.clearBox(23, 5, 0, 26, 9, 2);
  // Front defensive facade (+Z) with three arrow slits, gilded tablet, and battlements to y = 4.0m
  g.box(0, 1, 28, 31, 14, 30, 0xa8a194, 1);
  g.box(0, 1, 28, 31, 2, 30, 0x6c6861, 1);
  for (const ax of [6, 15, 25]) g.clearBox(ax, 4, 28, ax, 9, 30);
  g.box(10, 10, 31, 21, 12, 31, 0xd4a437, 1);
  g.box(15, 11, 31, 16, 11, 31, 0x8c231e, 1);
  g.box(0, 14, 30, 31, 14, 31, 0xa8a194, 1);
  for (const [x0, x1] of [[0, 4], [8, 12], [19, 23], [27, 31]]) g.box(x0, 15, 31, x1, 15, 31, 0xc9c1b2, 1);
  // Portcullis windlass massing and 14-step inter-floor stair (0.25m rise <= maxStepUp)
  g.box(10, 1, 22, 21, 7, 25, 0x694529, 1);
  for (let s = 0; s < 14; s += 1) {
    g.box(13, 1 + s, 4 + s, 18, 1 + s, 4 + s, 0x94663b, 1);
  }
  // Upper stone deck with central +Y hatch (vx/vz = 11..20 -> 2.5m x 2.5m)
  g.box(0, 15, 0, 31, 15, 29, 0xa8a194, 1);
  g.clearBox(11, 14, 11, 20, 15, 20);
}

function buildGatehouseDetailed(g, W, H, D, vs, lod) {

  const pal = {
    // Fortified palace ashlar limestone, flagging & dark granite plinths
    stoneBase: paint('ashlar', 0xa8a194),
    stoneLight: paint('ashlar', 0xc9c1b2),
    stoneDark: paint('ashlar', 0x6c6861),
    stoneSlate: paint('ashlar', 0x4c5057),

    // Heavy structural oak beams, winch frame, weapon racks & timber stair
    oakDark: paint('timber', 0x422a19),
    oakMid: paint('timber', 0x694529),
    oakWarm: paint('timber', 0x94663b),
    shieldRed: paint('timber', 0x8c231e),

    // Forged wrought iron portcullis chains/ratchet, steel halberds & gilded heraldry
    ironDark: paint('metal', 0x2b2f36),
    ironMid: paint('metal', 0x4c535e),
    steelBright: paint('metal', 0xa6aeb8),
    goldMain: paint('metal', 0xd4a437),
    goldBright: paint('metal', 0xf2cf66),
  };

  const toX = (xm) => clampInt(Math.round((xm + 4) / vs), 0, W);
  const toY = (ym) => clampInt(Math.round(ym / vs), 0, H);
  const toZ = (zm) => clampInt(Math.round((zm + 4) / vs), 0, D);

  function boxM(x0, y0, z0, x1, y1, z1, color, mat = 1) {
    const ix0 = clampInt(toX(x0), 0, W - 1);
    const ix1 = clampInt(toX(x1) - 1, 0, W - 1);
    const iy0 = clampInt(toY(y0), 0, H - 1);
    const iy1 = clampInt(toY(y1) - 1, 0, H - 1);
    const iz0 = clampInt(toZ(z0), 0, D - 1);
    const iz1 = clampInt(toZ(z1) - 1, 0, D - 1);
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, mat);
  }

  function clearBoxM(x0, y0, z0, x1, y1, z1) {
    const ix0 = clampInt(toX(x0), 0, W - 1);
    const ix1 = clampInt(toX(x1) - 1, 0, W - 1);
    const iy0 = clampInt(toY(y0), 0, H - 1);
    const iy1 = clampInt(toY(y1) - 1, 0, H - 1);
    const iz0 = clampInt(toZ(z0), 0, D - 1);
    const iz1 = clampInt(toZ(z1) - 1, 0, D - 1);
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
  }

  // 1. Grounded 8m x 8m Fortress Flagstone Floor with Flush Portcullis Chain Grate (y = 0..0.2m)
  const floorTopY = Math.max(0, toY(0.2) - 1);
  for (let iz = 0; iz < D; iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const inChainGrate =
        Math.abs(xm) <= 1.55 && zm >= 1.85 && zm <= 2.35;
      const inCorridorRunner =
        Math.abs(zm) <= 1.15;

      let floorFn;
      let mat = 1;
      if (inChainGrate) {
        const bar = Math.floor((xm + 4) / 0.25) & 1;
        floorFn = bar === 0 ? pal.ironDark : pal.stoneSlate;
      } else {
        const tu = Math.floor((xm + 4) / 0.8);
        const tv = Math.floor((zm + 4) / 0.8);
        if (inCorridorRunner) {
          floorFn = ((tu + tv) & 1) === 0 ? pal.stoneLight : pal.stoneBase;
        } else {
          floorFn = ((tu + tv) & 1) === 0 ? pal.stoneBase : pal.stoneDark;
        }
      }

      for (let iy = 0; iy <= floorTopY; iy += 1) {
        if (iy === 0 && floorTopY > 0) {
          g.set(ix, iy, iz, pal.stoneSlate(ix, iy, iz), 1);
        } else {
          g.set(ix, iy, iz, floorFn(ix, iy, iz), mat);
        }
      }
    }
  }

  // 2. Side Fortified Rampart-Link Walls (-X & +X) with Open 2.4m x 2.6m Guard Doorways
  boxM(-4.0, 0.2, -4.0, -3.3, 3.65, 3.7, pal.stoneBase, 1);
  boxM(3.3, 0.2, -4.0, 4.0, 3.65, 3.7, pal.stoneBase, 1);
  // Lower granite plinth course on interior & exterior walls
  boxM(-4.0, 0.2, -4.0, -3.28, 0.8, 3.7, pal.stoneDark, 1);
  boxM(3.28, 0.2, -4.0, 4.0, 0.8, 3.7, pal.stoneDark, 1);

  // Carve +-X 2.4m x 2.6m rampart-link arched doorways (z in [-1.2..1.2], y in [0.2..2.8])
  for (const [x0, x1] of [
    [-4.0, -3.2],
    [3.2, 4.0],
  ]) {
    clearBoxM(x0, 0.2, -1.2, x1, 2.8, 1.2);
    // Dressed limestone doorway jambs & heavy oak-and-iron lintel beam
    boxM(x0, 0.2, -1.42, x1, 2.8, -1.2, pal.stoneLight, 1);
    boxM(x0, 0.2, 1.2, x1, 2.8, 1.42, pal.stoneLight, 1);
    boxM(x0, 2.8, -1.5, x1, 3.08, 1.5, pal.oakDark, 1);
    boxM(x0, 2.8, -1.35, x1, 2.9, -1.2, pal.ironDark, 1);
    boxM(x0, 2.8, 1.2, x1, 2.9, 1.35, pal.ironDark, 1);
  }

  // 3. Rear Courtyard Guard Wall (-Z: z = -4.0..-3.3m) with Twin Splayed Guard Windows
  boxM(-4.0, 0.2, -4.0, 4.0, 0.8, -3.3, pal.stoneDark, 1);
  boxM(-4.0, 0.8, -4.0, 4.0, 3.65, -3.3, pal.stoneBase, 1);
  for (const wx of [-2.2, 2.2]) {
    clearBoxM(wx - 0.45, 1.15, -4.0, wx + 0.45, 2.45, -3.25);
    boxM(wx - 0.58, 1.02, -4.0, wx + 0.58, 1.16, -3.28, pal.stoneLight, 1);
    boxM(wx - 0.58, 2.45, -4.0, wx + 0.58, 2.64, -3.28, pal.stoneLight, 1);
  }

  // 4. Exterior Defensive Facade (+Z: z = 3.1..4.0m)
  // Main fortified ashlar curtain wall (z = 3.1..3.7m)
  boxM(-4.0, 0.2, 3.1, 4.0, 0.8, 3.7, pal.stoneDark, 1);
  boxM(-4.0, 0.8, 3.1, 4.0, 3.65, 3.7, pal.stoneBase, 1);

  // Three narrow defensive arrow-slit embrasures (x = -2.35, 0.0, 2.35)
  for (const ax of [-2.35, 0.0, 2.35]) {
    // Wide interior archer splay (z = 3.05..3.45)
    clearBoxM(ax - 0.42, 0.95, 3.05, ax + 0.42, 2.45, 3.45);
    // Narrow exterior vertical arrow slit (z = 3.4..3.78, 0.24m wide)
    clearBoxM(ax - 0.14, 1.0, 3.4, ax + 0.14, 2.4, 3.78);
    // Cruciform crossbow crosslet notch at y = 1.65..1.85m
    clearBoxM(ax - 0.34, 1.65, 3.45, ax + 0.34, 1.85, 3.78);
    // Dressed limestone sill & embrasure hood
    boxM(ax - 0.5, 0.85, 3.05, ax + 0.5, 0.98, 3.75, pal.stoneLight, 1);
  }

  // Gilded Imperial Heraldic Lintel Stone Tablet on +Z facade (x = -1.45..1.45, y = 2.55..3.15m)
  boxM(-1.5, 2.55, 3.62, 1.5, 3.16, 3.86, pal.stoneLight, 1);
  boxM(-1.35, 2.65, 3.76, 1.35, 3.06, 3.92, pal.goldMain, 1);
  boxM(-0.42, 2.62, 3.8, 0.42, 3.12, 3.96, pal.goldBright, 1);
  boxM(-0.22, 2.74, 3.88, 0.22, 2.98, 3.98, pal.shieldRed, 1);

  // Corbeled Stone Machicolation Brackets & Crenellated Battlement Merlons (z = 3.6..4.0m, y = 3.2..4.0m)
  for (let cx = -3.6; cx <= 3.61; cx += 1.2) {
    boxM(cx - 0.18, 3.2, 3.65, cx + 0.18, 3.42, 3.88, pal.stoneDark, 1);
    boxM(cx - 0.22, 3.4, 3.65, cx + 0.22, 3.62, 3.98, pal.stoneLight, 1);
  }
  // Continuous corbeled parapet sill (y = 3.55..3.76m)
  boxM(-4.0, 3.55, 3.65, 4.0, 3.76, 4.0, pal.stoneBase, 1);
  // Alternating stone battlement merlons reaching y = 4.0m
  for (const [mx0, mx1] of [
    [-4.0, -2.9],
    [-2.1, -0.8],
    [0.8, 2.1],
    [2.9, 4.0],
  ]) {
    boxM(mx0, 3.76, 3.68, mx1, 4.0, 4.0, pal.stoneLight, 1);
  }

  // 5. Heavy Oak & Wrought-Iron Portcullis Winch Mechanism (x = -1.75..1.75, z = 1.5..2.55)
  // Twin heavy oak A-frame cheek stanchions with wrought-iron bolt plates
  for (const sx of [-1.55, 1.55]) {
    boxM(sx - 0.2, 0.2, 1.52, sx + 0.2, 0.5, 2.55, pal.oakDark, 1);
    boxM(sx - 0.16, 0.5, 1.65, sx + 0.16, 1.88, 2.42, pal.oakMid, 1);
    boxM(sx - 0.2, 1.15, 1.62, sx + 0.2, 1.32, 2.45, pal.ironDark, 1);
    boxM(sx - 0.2, 1.72, 1.68, sx + 0.2, 1.9, 2.38, pal.ironMid, 1);
  }
  // Heavy top oak cross-tie beam & horizontal oak-and-iron windlass drum
  boxM(-1.65, 1.75, 1.88, 1.65, 1.96, 2.2, pal.oakDark, 1);
  boxM(-1.38, 1.12, 1.8, 1.38, 1.64, 2.28, pal.oakWarm, 1);
  // Wrought-iron chain drum collars & twin vertical portcullis lifting chains descending to grate
  for (const cx of [-0.9, 0.9]) {
    boxM(cx - 0.2, 1.06, 1.74, cx + 0.2, 1.7, 2.34, pal.ironDark, 1);
    boxM(cx - 0.08, 0.2, 1.98, cx + 0.08, 1.12, 2.14, pal.ironMid, 1);
  }
  // Spoked iron ratchet wheel & oak capstan hand-levers on right side (+X) of winch
  boxM(1.75, 0.96, 1.64, 1.92, 1.8, 2.44, pal.ironDark, 1);
  boxM(1.9, 1.3, 1.96, 2.22, 1.46, 2.12, pal.ironMid, 1);
  boxM(2.02, 0.82, 1.98, 2.16, 1.94, 2.1, pal.oakWarm, 1);
  boxM(2.02, 1.32, 1.48, 2.16, 1.44, 2.6, pal.oakWarm, 1);

  // 6. Garrison Weapon Racks along Rear Wall (-Z piers: x = -3.1..-1.65 and x = 1.65..3.1)
  for (const [rx0, rx1] of [
    [-3.05, -1.75],
    [1.75, 3.05],
  ]) {
    // Oak frame uprights & slotted horizontal rails
    boxM(rx0, 0.2, -3.22, rx0 + 0.14, 1.95, -2.75, pal.oakDark, 1);
    boxM(rx1 - 0.14, 0.2, -3.22, rx1, 1.95, -2.75, pal.oakDark, 1);
    boxM(rx0, 0.32, -3.2, rx1, 0.46, -2.78, pal.oakMid, 1);
    boxM(rx0, 1.32, -3.2, rx1, 1.46, -2.86, pal.oakMid, 1);
    // Upright garrison halberds/spears (oak shafts + bright steel blades)
    const count = lod === 2 ? 2 : 3;
    for (let i = 0; i < count; i += 1) {
      const sx = rx0 + 0.26 + ((rx1 - rx0 - 0.52) * i) / Math.max(1, count - 1);
      boxM(sx - 0.05, 0.46, -3.04, sx + 0.05, 1.95, -2.94, pal.oakWarm, 1);
      boxM(sx - 0.08, 1.95, -3.06, sx + 0.08, 2.38, -2.92, pal.steelBright, 1);
    }
    // Round crimson-and-gold guard shield resting on lower rack front
    const midX = (rx0 + rx1) * 0.5;
    boxM(midX - 0.32, 0.46, -2.8, midX + 0.32, 1.1, -2.66, pal.shieldRed, 1);
    boxM(midX - 0.12, 0.66, -2.7, midX + 0.12, 0.9, -2.62, pal.goldMain, 1);
  }

  // 7. Inter-Floor Heavy Timber Staircase rising from -Z bay up into central +Y hatch
  // Leaves +-X rampart-link corridor unobstructed on the floor while meeting the [0, 4, 0] hatch
  // with step risers quantized within KinematicCapsule maxStepUp = 0.30m on all 3 LODs.
  const floorTopM = (floorTopY + 1) * vs;
  const stepRiseM = lod === 2 ? 0.25 : 0.2;
  const stepCount = lod === 2 ? 14 : 17;
  const zRunStart = -3.0;
  const zRunLen = lod === 2 ? 3.5 : 3.4;
  for (let s = 0; s < stepCount; s += 1) {
    const sy0 = floorTopM + s * stepRiseM;
    const sy1 = Math.min(3.75, floorTopM + (s + 1) * stepRiseM);
    const sz0 = zRunStart + (s / stepCount) * zRunLen;
    const sz1 = zRunStart + ((s + 1) / stepCount) * zRunLen + (lod === 0 ? 0.1 : 0);
    boxM(-0.78, sy0, sz0, 0.78, sy1, sz1, pal.oakWarm, 1);
    // Side dark-oak stair stringer rails
    boxM(-0.92, sy0, sz0, -0.78, Math.min(3.85, sy1 + 0.35), sz1, pal.oakDark, 1);
    boxM(0.78, sy0, sz0, 0.92, Math.min(3.85, sy1 + 0.35), sz1, pal.oakDark, 1);
  }

  // 8. Heavy Beamed Ceiling & Stackable Upper Floor Deck with Central +Y Stair Hatch (y = 3.4..4.0m)
  for (const bz of [-3.1, -1.45, 1.45, 3.0]) {
    boxM(-3.5, 3.4, bz - 0.16, 3.5, 3.7, bz + 0.16, pal.oakDark, 1);
  }
  for (const bx of [-1.45, 1.45]) {
    boxM(bx - 0.16, 3.4, -3.3, bx + 0.16, 3.7, 3.1, pal.oakDark, 1);
  }
  // Solid stackable upper stone deck reaching y = 4.0m across [-4..4, -4..3.7]
  boxM(-4.0, 3.68, -4.0, 4.0, 4.0, 3.72, pal.stoneBase, 1);
  // Carve central 2.4m x 2.4m +Y gatehouse_stair ceiling hatch at [0, 4, 0]
  clearBoxM(-1.2, 3.35, -1.2, 1.2, 4.0, 1.2);
  // Oak-and-iron hatch curbing frame around the +Y stair opening
  boxM(-1.34, 3.68, -1.34, 1.34, 3.96, -1.2, pal.oakMid, 1);
  boxM(-1.34, 3.68, 1.2, 1.34, 3.96, 1.34, pal.oakMid, 1);
  boxM(-1.34, 3.68, -1.2, -1.2, 3.96, 1.2, pal.oakMid, 1);
  boxM(1.2, 3.68, -1.2, 1.34, 3.96, 1.2, pal.oakMid, 1);
  // Iron corner brackets on the ceiling hatch frame
  for (const [hx, hz] of [
    [-1.28, -1.28],
    [1.28, -1.28],
    [-1.28, 1.28],
    [1.28, 1.28],
  ]) {
    boxM(hx - 0.1, 3.68, hz - 0.1, hx + 0.1, 3.98, hz + 0.1, pal.ironDark, 1);
  }

  // LOD0 portal-safe ArchitecturalRelief pilasters flanking the -X/+X rampart-link doorways (mat = 1)
  if (lod === 0) {
    const westStamp = wallFrame(g, 'left', 4);
    const eastStamp = wallFrame(g, 'right', 75);
    for (const c of [20, 60]) {
      steppedPier(westStamp, { center: c, base: 2, spring: 28, half: 2, stone: pal.stoneBase, trim: pal.stoneLight });
      steppedPier(eastStamp, { center: c, base: 2, spring: 28, half: 2, stone: pal.stoneBase, trim: pal.stoneLight });
    }
  }
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_rampart_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.6, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_east_rampart_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.2, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.6, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.2, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_portcullis_winch_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.6, y: 0.2, z: 2.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 1.4, z: 2.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.8, y: 0.2, z: 2.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_weapon_rack_storage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.2, z: -1.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.2, z: -2.9 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.2, z: -1.6 }), yaw: 0 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'west_rampart_door', kind: 'door', socket: 'sock_west_rampart_door', at: Object.freeze([-3.6, 0.2, 0.0]) }),
    Object.freeze({ id: 'east_rampart_door', kind: 'door', socket: 'sock_east_rampart_door', at: Object.freeze([3.6, 0.2, 0.0]) }),
    Object.freeze({ id: 'portcullis_winch_control', kind: 'control', socket: 'sock_portcullis_winch_control', at: Object.freeze([1.9, 1.4, 2.0]) }),
    Object.freeze({ id: 'weapon_rack_storage', kind: 'storage', socket: 'sock_weapon_rack_storage', at: Object.freeze([-2.4, 0.2, -2.9]), accepts: Object.freeze(['weapon', 'tool']), slots: 4 }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['gatehouse_winch_plan']) }),
    Object.freeze({ id: 'gatehouse_facade_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['fortress_ashlar', 'gilded_tablet']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'gatehouse_winch_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'winch_chamber', floorId: 0, kind: 'gatehouse', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'target_winch_chamber', kind: 'gatehouse', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'gatehouse_facade_trim', roomId: 'winch_chamber' }),
      ]),
    }),
    Object.freeze({ id: 'fortress_ashlar', kind: 'wall', material: 'fortress_ashlar' }),
    Object.freeze({ id: 'gilded_tablet', kind: 'wall', material: 'gilded_tablet' }),
  ]),
});

/**
 * Builds the 8m x 4m x 8m palace gatehouse winch-chamber module at the requested LOD.
 * LOD0: 80x40x80 @ 0.10m, LOD1: 40x20x40 @ 0.20m, LOD2: 32x16x32 @ 0.25m.
 */
function build(options = {}) {
  const rawLod = options.lod ?? options.lodLevel ?? 0;
  const lod = rawLod >= 2 ? 2 : rawLod >= 1 ? 1 : 0;
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const W = Math.round(8 / vs);
  const H = Math.round(4 / vs);
  const D = Math.round(8 / vs);
  const g = grid(W, H, D, vs);
  if (lod === 2) buildGatehouseLod2(g);
  else buildGatehouseDetailed(g, W, H, D, vs, lod);
  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ID, g, { lodLevel: 0 });
  handle.id = ID;
  handle.groundOffsetY = 0;
  handle.complexMeta = complexMeta;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export default Object.freeze({
  id: ID,
  name: '宫城上层城楼闸室跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
