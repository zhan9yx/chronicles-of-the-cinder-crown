/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_spire.js
 * Session 4 Phase 2 Bonus Wave CX04 (seat neon04):
 * Palace Precinct corner arrow-tower pyramidal spire cap (8m x 4m x 8m complex
 * prototype, spire interface, capping the 28m corner tower) with three true
 * voxel LOD tiers (0.1m / 0.2m / 0.25m).
 * Features corbelled perimeter parapet with crenellated merlons (bufMinY === 0),
 * paved parapet walk, sealed -Y tower hatch trapdoor, central louvered masonry
 * drum, steep four-sided blue-grey slate and bronze-glazed tile pyramidal roof,
 * four upturned corner ridge-beast stone ornaments, and a gilded spire finial
 * rising cleanly to 4.0m.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_palace_precinct_spire';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_spire_parapet_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 2.7 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 2.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: 2.9 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_spire_finial_marker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: -2.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: -2.1 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.45, z: -2.8 }), yaw: Math.PI }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_spire_parapet_door', kind: 'door', socket: 'sock_spire_parapet_door', at: Object.freeze([0.0, 0.45, 1.8]) }),
    Object.freeze({ id: 'port_spire_finial_marker', kind: 'clue', socket: 'sock_spire_finial_marker', at: Object.freeze([0.0, 3.5, 0.0]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.5 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar' }),
  ]),
});

const complexMeta = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'spire',
  interfaceId: 'spire',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '-Y',
      centerM: Object.freeze([0, 0, 0]),
      widthM: 2.2,
      heightM: 0.4,
      role: 'tower_cap_seal',
    }),
  ]),
  walkSurfaces: Object.freeze(['spire_parapet_walk']),
});

function boxM(g, vs, x0, y0, z0, x1, y1, z1, col) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.floor(x0 / vs + 1e-6)));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.floor(y0 / vs + 1e-6)));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.floor(z0 / vs + 1e-6)));
  const ix1 = Math.max(ix0, Math.min(g.dimX - 1, Math.ceil(x1 / vs - 1e-6) - 1));
  const iy1 = Math.max(iy0, Math.min(g.dimY - 1, Math.ceil(y1 / vs - 1e-6) - 1));
  const iz1 = Math.max(iz0, Math.min(g.dimZ - 1, Math.ceil(z1 / vs - 1e-6) - 1));
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, col);
}

function clearBoxM(g, vs, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.floor(x0 / vs + 1e-6)));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.floor(y0 / vs + 1e-6)));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.floor(z0 / vs + 1e-6)));
  const ix1 = Math.max(ix0, Math.min(g.dimX - 1, Math.ceil(x1 / vs - 1e-6) - 1));
  const iy1 = Math.max(iy0, Math.min(g.dimY - 1, Math.ceil(y1 / vs - 1e-6) - 1));
  const iz1 = Math.max(iz0, Math.min(g.dimZ - 1, Math.ceil(z1 / vs - 1e-6) - 1));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

function makePalette() {
  return {
    ashlarPale: paint('ashlar', 0xc9c6be),
    ashlarMid: paint('ashlar', 0xada9a0),
    ashlarDark: paint('ashlar', 0x8a867e),
    plinthStone: paint('ashlar', 0x6f6c66),
    sandstoneWarm: paint('ashlar', 0xcfa978),
    sandstoneDeep: paint('ashlar', 0xb38a59),
    sandstoneLight: paint('ashlar', 0xe0c194),
    beastLimestone: paint('ashlar', 0xdcd6c8),
    flagstoneWalk: paint('ashlar', 0x918e87),
    slateDrain: paint('ashlar', 0x565c63),
    roofSlateDeep: paint('tile', 0x354654),
    roofSlateMid: paint('tile', 0x455a6b),
    bronzeGlaze: paint('glaze', 0x3b6e64),
    bronzeGlazeLight: paint('glaze', 0x4f8a7d),
    ridgeBronze: paint('metal', 0x5c756b),
    oakDark: paint('timber', 0x543822),
    oakMid: paint('timber', 0x755033),
    ironBand: paint('metal', 0x44484f),
    giltGold: paint('metal', 0xd9b048),
    giltBright: paint('metal', 0xedd077),
  };
}

function buildCornerSpireGrid(lod) {
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8 / vs);
  const dimY = Math.round(4 / vs);
  const dimZ = Math.round(8 / vs);
  const g = grid(dimX, dimY, dimZ, vs);
  const pal = makePalette();

  if (lod === 2) {
    // Lean LOD2 pyramidal spire cap on 32x16x32 @ 0.25m (exact 8x4x8m, bufMinY === 0, single material).
    // Parapet deck sits at y = 0.50m (matching LOD0 0.50m) and keeps -Y tower_cap_seal solid/closed.
    boxM(g, vs, 0, 0, 0, 8, 0.5, 8, 0x918e87);
    // Perimeter breastwork (0.50m thick, leaving continuous 1.00m parapet walk around the drum)
    boxM(g, vs, 0, 0.5, 0, 8, 1.0, 0.5, 0xc9c6be);
    boxM(g, vs, 0, 0.5, 7.5, 8, 1.0, 8, 0xc9c6be);
    boxM(g, vs, 0, 0.5, 0, 0.5, 1.0, 8, 0xc9c6be);
    boxM(g, vs, 7.5, 0.5, 0, 8, 1.0, 8, 0xc9c6be);
    for (const [cx, cz] of [[0, 0], [7.0, 0], [0, 7.0], [7.0, 7.0]]) {
      boxM(g, vs, cx, 1.0, cz, cx + 1.0, 1.5, cz + 1.0, 0xcfa978);
    }
    // Central masonry drum & stepped pyramidal spire reaching exact y = 4.00m
    boxM(g, vs, 2.25, 0.5, 2.25, 5.75, 1.25, 5.75, 0x8a867e);
    boxM(g, vs, 1.5, 1.25, 1.5, 6.5, 1.5, 6.5, 0x3b6e64);
    boxM(g, vs, 1.75, 1.5, 1.75, 6.25, 1.75, 6.25, 0x354654);
    boxM(g, vs, 2.0, 1.75, 2.0, 6.0, 2.0, 6.0, 0x354654);
    boxM(g, vs, 2.25, 2.0, 2.25, 5.75, 2.25, 5.75, 0x455a6b);
    boxM(g, vs, 2.5, 2.25, 2.5, 5.5, 2.5, 5.5, 0x3b6e64);
    boxM(g, vs, 2.75, 2.5, 2.75, 5.25, 2.75, 5.25, 0x354654);
    boxM(g, vs, 3.0, 2.75, 3.0, 5.0, 3.0, 5.0, 0x354654);
    boxM(g, vs, 3.25, 3.0, 3.25, 4.75, 3.25, 4.75, 0x3b6e64);
    boxM(g, vs, 3.5, 3.25, 3.5, 4.5, 3.5, 4.5, 0x3b6e64);
    boxM(g, vs, 3.75, 3.5, 3.75, 4.25, 4.0, 4.25, 0xd9b048);
    return g;
  }

  // 1. Solid tower-cap base deck & corbelled overhang (y = 0..0.4, guarantees bufMinY === 0 & 8x8 footprint)
  // Core structural slab (0.2..7.8 at y = 0..0.2, stepping out to 0..8 at y = 0.2..0.4)
  boxM(g, vs, 0.2, 0.0, 0.2, 7.8, 0.2, 7.8, pal.plinthStone);
  boxM(g, vs, 0.0, 0.2, 0.0, 8.0, 0.4, 8.0, pal.ashlarMid);
  // Corner grounding piers touching y = 0 right at the 8x8 corners so outer base is firmly seated
  boxM(g, vs, 0.0, 0.0, 0.0, 1.2, 0.4, 1.2, pal.sandstoneDeep);
  boxM(g, vs, 6.8, 0.0, 0.0, 8.0, 0.4, 1.2, pal.sandstoneDeep);
  boxM(g, vs, 0.0, 0.0, 6.8, 1.2, 0.4, 8.0, pal.sandstoneDeep);
  boxM(g, vs, 6.8, 0.0, 6.8, 8.0, 0.4, 8.0, pal.sandstoneDeep);

  // Machicolation / corbel brackets stepping along all 4 outer edges (y = 0.0..0.25)
  for (let p = 1.4; p <= 6.4; p += 0.8) {
    boxM(g, vs, p, 0.0, 0.0, p + 0.35, 0.25, 0.25, pal.sandstoneWarm);
    boxM(g, vs, p, 0.0, 7.75, p + 0.35, 0.25, 8.0, pal.sandstoneWarm);
    boxM(g, vs, 0.0, 0.0, p, 0.25, 0.25, p + 0.35, pal.sandstoneWarm);
    boxM(g, vs, 7.75, 0.0, p, 8.0, 0.25, p + 0.35, pal.sandstoneWarm);
  }

  // Parapet walkway paving (spire_parapet_walk, y = 0.3..0.45)
  boxM(g, vs, 0.5, 0.3, 0.5, 7.5, 0.45, 7.5, pal.flagstoneWalk);
  boxM(g, vs, 0.65, 0.35, 0.65, 7.35, 0.45, 7.35, pal.slateDrain);
  boxM(g, vs, 0.85, 0.35, 0.85, 7.15, 0.45, 7.15, pal.flagstoneWalk);

  // Sealed -Y tower-cap hatch collar (aligned to portal [0, 0, 0], 2.2m x 0.4m -> 2.9..5.1)
  boxM(g, vs, 2.75, 0.0, 2.75, 5.25, 0.45, 5.25, pal.sandstoneWarm);
  boxM(g, vs, 2.95, 0.0, 2.95, 5.05, 0.4, 5.05, pal.oakDark);
  boxM(g, vs, 2.95, 0.1, 3.85, 5.05, 0.42, 4.15, pal.ironBand);

  // 2. Perimeter stone breastwork & crenellated merlons (y = 0.4..1.45)
  // Continuous lower breastwork wall (y = 0.4..0.95, thickness 0.5m)
  boxM(g, vs, 0.0, 0.4, 0.0, 8.0, 0.95, 0.5, pal.ashlarPale);
  boxM(g, vs, 0.0, 0.4, 7.5, 8.0, 0.95, 8.0, pal.ashlarPale);
  boxM(g, vs, 0.0, 0.4, 0.0, 0.5, 0.95, 8.0, pal.ashlarPale);
  boxM(g, vs, 7.5, 0.4, 0.0, 8.0, 0.95, 8.0, pal.ashlarPale);
  // Warm sandstone coping band at embrasure sill (y = 0.9..1.0)
  boxM(g, vs, 0.0, 0.9, 0.0, 8.0, 1.0, 0.52, pal.sandstoneWarm);
  boxM(g, vs, 0.0, 0.9, 7.48, 8.0, 1.0, 8.0, pal.sandstoneWarm);
  boxM(g, vs, 0.0, 0.9, 0.0, 0.52, 1.0, 8.0, pal.sandstoneWarm);
  boxM(g, vs, 7.48, 0.9, 0.0, 8.0, 1.0, 8.0, pal.sandstoneWarm);

  // Four stout corner bastion merlons (1.0m x 1.0m, y = 1.0..1.55)
  const cornerMerlons = [
    [0.0, 0.0],
    [7.0, 0.0],
    [0.0, 7.0],
    [7.0, 7.0],
  ];
  for (const [cx, cz] of cornerMerlons) {
    boxM(g, vs, cx, 1.0, cz, cx + 1.0, 1.45, cz + 1.0, pal.ashlarMid);
    boxM(g, vs, cx, 1.45, cz, cx + 1.0, 1.55, cz + 1.0, pal.sandstoneLight);
    if (lod <= 1) {
      // Corner sandstone quoin accent
      boxM(g, vs, cx, 0.4, cz, cx + 0.35, 1.45, cz + 0.35, pal.sandstoneWarm);
    }
  }

  // Rhythmic side merlons separated by 0.6m embrasure gaps along all 4 sides
  const merlonSpans = [
    [1.6, 2.4],
    [3.0, 3.8],
    [4.2, 5.0],
    [5.6, 6.4],
  ];
  for (const [m0, m1] of merlonSpans) {
    // -Z & +Z merlons
    boxM(g, vs, m0, 1.0, 0.0, m1, 1.38, 0.5, pal.ashlarPale);
    boxM(g, vs, m0, 1.38, 0.0, m1, 1.48, 0.52, pal.sandstoneLight);
    boxM(g, vs, m0, 1.0, 7.5, m1, 1.38, 8.0, pal.ashlarPale);
    boxM(g, vs, m0, 1.38, 7.48, m1, 1.48, 8.0, pal.sandstoneLight);
    // -X & +X merlons
    boxM(g, vs, 0.0, 1.0, m0, 0.5, 1.38, m1, pal.ashlarPale);
    boxM(g, vs, 0.0, 1.38, m0, 0.52, 1.48, m1, pal.sandstoneLight);
    boxM(g, vs, 7.5, 1.0, m0, 8.0, 1.38, m1, pal.ashlarPale);
    boxM(g, vs, 7.48, 1.38, m0, 8.0, 1.48, m1, pal.sandstoneLight);

    // Narrow vertical loophole slits carved into central merlons at LOD0
    if (lod === 0 && (m0 === 3.0 || m0 === 4.2)) {
      const mid = (m0 + m1) * 0.5;
      clearBoxM(g, vs, mid - 0.08, 1.05, 0.0, mid + 0.08, 1.35, 0.52);
      clearBoxM(g, vs, mid - 0.08, 1.05, 7.48, mid + 0.08, 1.35, 8.0);
      clearBoxM(g, vs, 0.0, 1.05, mid - 0.08, 0.52, 1.35, mid + 0.08);
      clearBoxM(g, vs, 7.48, 1.05, mid - 0.08, 8.0, 1.35, mid + 0.08);
    }
  }

  // 3. Central masonry & timber spire drum (x = 2.2..5.8, z = 2.2..5.8, y = 0.45..1.35)
  boxM(g, vs, 2.2, 0.45, 2.2, 5.8, 1.3, 5.8, pal.ashlarDark);
  // Warm sandstone corner piers on the spire drum
  const drumCorners = [
    [2.15, 2.15],
    [5.35, 2.15],
    [2.15, 5.35],
    [5.35, 5.35],
  ];
  for (const [dx, dz] of drumCorners) {
    boxM(g, vs, dx, 0.45, dz, dx + 0.5, 1.35, dz + 0.5, pal.sandstoneWarm);
  }
  // Recessed timber louvered vents on -X, +X, -Z faces & arched oak parapet door on +Z face
  boxM(g, vs, 2.18, 0.65, 3.1, 2.35, 1.15, 4.9, pal.oakDark);
  boxM(g, vs, 5.65, 0.65, 3.1, 5.82, 1.15, 4.9, pal.oakDark);
  boxM(g, vs, 3.1, 0.65, 2.18, 4.9, 1.15, 2.35, pal.oakDark);
  // +Z parapet access oak door with iron bands
  boxM(g, vs, 3.55, 0.45, 5.65, 4.45, 1.2, 5.85, pal.oakMid);
  boxM(g, vs, 3.55, 0.65, 5.75, 4.45, 0.75, 5.88, pal.ironBand);
  boxM(g, vs, 3.55, 1.0, 5.75, 4.45, 1.1, 5.88, pal.ironBand);

  // Heavy dark oak eave bracket ring beneath the spire overhang (y = 1.15..1.35)
  boxM(g, vs, 1.8, 1.18, 1.8, 6.2, 1.32, 6.2, pal.oakDark);

  // 4. Steep four-sided pyramidal slate & bronze-glazed tile spire roof (y = 1.3..3.3)
  // Broad bronze-glazed eave skirt (y = 1.3..1.48)
  boxM(g, vs, 1.45, 1.3, 1.45, 6.55, 1.46, 6.55, pal.bronzeGlaze);
  // Concave stepped pyramidal spire layers (rising from y = 1.45 to y = 3.3)
  const spireTiers = 16;
  const yStart = 1.45;
  const yEnd = 3.3;
  for (let t = 0; t < spireTiers; t++) {
    const frac0 = t / spireTiers;
    const frac1 = (t + 1) / spireTiers;
    const ty0 = yStart + frac0 * (yEnd - yStart);
    const ty1 = yStart + frac1 * (yEnd - yStart);
    // Slightly concave palace pagoda-spire sweep
    const curve = Math.pow(1 - frac0, 1.18);
    const halfW = 0.35 + 2.1 * curve;
    const x0 = 4.0 - halfW;
    const x1 = 4.0 + halfW;
    const z0 = 4.0 - halfW;
    const z1 = 4.0 + halfW;

    // Alternate deep blue-grey slate and bronze-glazed decorative bands
    let roofCol = t % 2 === 0 ? pal.roofSlateDeep : pal.roofSlateMid;
    if (t === 0 || t === 5 || t === 11 || t === spireTiers - 1) {
      roofCol = t % 2 === 0 ? pal.bronzeGlaze : pal.bronzeGlazeLight;
    }
    boxM(g, vs, x0, ty0, z0, x1, ty1, z1, roofCol);

    // Raised bronze-stone diagonal hip ridges along all 4 corners of the pyramidal spire
    const rW = Math.max(vs, 0.22);
    boxM(g, vs, x0 - 0.05, ty0, z0 - 0.05, x0 + rW, ty1 + 0.06, z0 + rW, pal.ridgeBronze);
    boxM(g, vs, x1 - rW, ty0, z0 - 0.05, x1 + 0.05, ty1 + 0.06, z0 + rW, pal.ridgeBronze);
    boxM(g, vs, x0 - 0.05, ty0, z1 - rW, x0 + rW, ty1 + 0.06, z1 + 0.05, pal.ridgeBronze);
    boxM(g, vs, x1 - rW, ty0, z1 - rW, x1 + 0.05, ty1 + 0.06, z1 + 0.05, pal.ridgeBronze);
  }

  // 5. Four upturned eaves & carved stone ridge-beast finials (石兽脊饰) at roof corners
  const eaveCorners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  for (const [sx, sz] of eaveCorners) {
    const bx = 4.0 + sx * 2.45;
    const bz = 4.0 + sz * 2.45;
    // Upturned bronze eave tip
    boxM(g, vs, bx - 0.22, 1.38, bz - 0.22, bx + 0.22, 1.62, bz + 0.22, pal.bronzeGlazeLight);
    // Perched carved stone ridge beast body + crest
    const ix = 4.0 + sx * 2.28;
    const iz = 4.0 + sz * 2.28;
    boxM(g, vs, ix - 0.16, 1.56, iz - 0.16, ix + 0.16, 1.85, iz + 0.16, pal.beastLimestone);
    if (lod <= 1) {
      const hx = 4.0 + sx * 2.42;
      const hz = 4.0 + sz * 2.42;
      boxM(g, vs, hx - 0.12, 1.78, hz - 0.12, hx + 0.12, 2.02, hz + 0.12, pal.sandstoneLight);
    }
  }

  // 6. Lotus pedestal & vertical gilded finial spire (鎏金宝刹, rising cleanly to y = 4.0m)
  // Carved sandstone & bronze lotus collar capping the spire apex (y = 3.22..3.45)
  boxM(g, vs, 3.55, 3.22, 3.55, 4.45, 3.38, 4.45, pal.sandstoneLight);
  boxM(g, vs, 3.65, 3.38, 3.65, 4.35, 3.52, 4.35, pal.bronzeGlazeLight);
  // Gilded lotus base & vertical mast up to y = 4.0m
  boxM(g, vs, 3.78, 3.5, 3.78, 4.22, 3.66, 4.22, pal.giltGold);
  boxM(g, vs, 3.88, 3.64, 3.88, 4.12, 4.0, 4.12, pal.giltBright);
  // Ceremonial gilded rings (相轮) on the mast
  boxM(g, vs, 3.8, 3.72, 3.8, 4.2, 3.8, 4.2, pal.giltGold);
  boxM(g, vs, 3.84, 3.86, 3.84, 4.16, 3.92, 4.16, pal.giltGold);

  return g;
}

export default Object.freeze({
  id: ENTRY_ID,
  name: '宫城角塔攒尖收顶跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build(options = {}) {
    const rawLod = options?.lod ?? options?.lodLevel ?? 0;
    const lod = rawLod === 1 ? 1 : rawLod >= 2 ? 2 : 0;
    const g = buildCornerSpireGrid(lod);
    if (lod === 0) {
      const proxy = {
        dimX: g.dimX,
        dimY: g.dimY,
        dimZ: g.dimZ,
        box(ax, ay, az, bx, by, bz, col) {
          const x0 = Math.max(0, Math.min(ax, bx));
          const x1 = Math.min(g.dimX - 1, Math.max(ax, bx));
          const y0 = Math.max(0, Math.min(ay, by));
          const y1 = Math.min(g.dimY - 1, Math.max(ay, by));
          const z0 = Math.max(0, Math.min(az, bz));
          const z1 = Math.min(g.dimZ - 1, Math.max(az, bz));
          for (let y = y0; y <= y1; y += 1) {
            for (let z = z0; z <= z1; z += 1) {
              for (let x = x0; x <= x1; x += 1) {
                if (g.get(x, y, z) !== 0) g.set(x, y, z, col, 1);
              }
            }
          }
        },
      };
      const stamp = wallFrame(proxy, 'rear', 22);
      steppedPier(stamp, {
        center: 40,
        base: 4,
        spring: 18,
        half: 2,
        stone: 0x8a867e,
        trim: 0xcfa978,
      });
    }
    options?.inspectGrid?.(g, 'root');
    const handle = buildCraftAssetHandle(`${ENTRY_ID}_lod${lod}`, g, { lodLevel: 0 });
    handle.groundOffsetY = 0;
    handle.complexMeta = complexMeta;
    handle.kineticParts = Object.freeze([]);
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
    handle.roomKit = roomKit;
    return handle;
  },
});
