/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_arcade.js
 * Pack: pack_cx_complex_prototypes
 * Imperial palace two-story stackable courtyard arcade bay (8m x 4m x 8m): solid
 * ashlar outer wall on -X with three recessed blind-arch niches and unlit cast-bronze
 * wall sconce brackets, courtyard-facing twin round-arch stone colonnade with low
 * pierced stone balustrades on +X, open north-south gallery walkway on +-Z with
 * transverse stone ribs, and flat stackable stone deck with stepped cornice across
 * three native LOD resolutions.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ID = 'cx_palace_precinct_arcade';

export const complexMeta = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'arcade',
  interfaceId: 'arcade',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.5, 4]),
      widthM: 4.4,
      heightM: 3.0,
      role: 'arcade_walk',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.5, -4]),
      widthM: 4.4,
      heightM: 3.0,
      role: 'arcade_walk',
    }),
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.5, 0]),
      widthM: 4.4,
      heightM: 3.0,
      role: 'courtyard_open',
    }),
  ]),
  walkSurfaces: Object.freeze(['arcade_gallery_paving']),
});

function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function buildArcadeLod2(g) {
  // Lean 0.25m (32x16x32) far-LOD arcade silhouette: preserves -X wall, +X wide open arch,
  // flank balustrades, +-Z transverse vault ribs, and flat 4.0m stackable deck.
  g.box(0, 0, 0, 31, 0, 31, 0xdcd3c1, 1);
  g.box(6, 0, 0, 25, 0, 31, 0xe2dbd0, 1);
  // -X solid outer ashlar wall with recessed blind niches
  g.box(0, 1, 0, 2, 14, 31, 0xc2b7a3, 1);
  g.box(0, 1, 0, 2, 3, 31, 0x7e766b, 1);
  for (const cz of [6, 15, 25]) g.box(2, 4, cz - 2, 2, 10, cz + 2, 0x52575e, 1);
  // +X courtyard-facing arcade spandrel, piers, and low flank balustrades
  g.box(29, 10, 0, 31, 14, 31, 0xc2b7a3, 1);
  g.clearBox(29, 1, 6, 31, 12, 25);
  g.clearBox(29, 13, 9, 31, 13, 22);
  g.box(29, 14, 15, 31, 14, 16, 0xd6ad4f, 1);
  for (const [z0, z1] of [[3, 5], [26, 28]]) g.box(29, 1, z0, 30, 3, z1, 0xdcd3c1, 1);
  for (const [z0, z1] of [[0, 2], [29, 31]]) {
    g.box(29, 1, z0, 31, 2, z1, 0x7e766b, 1);
    g.box(29, 3, z0, 31, 8, z1, 0xdcd3c1, 1);
    g.box(29, 9, z0, 31, 9, z1, 0xb3a58e, 1);
  }
  // +-Z transverse stone vault ribs (clear height >= 3.0m)
  for (const [z0, z1] of [[0, 1], [15, 16], [30, 31]]) g.box(3, 13, z0, 28, 14, z1, 0xc2b7a3, 1);
  // Flat upper deck reaching y = 4.0m with +X cornice
  g.box(0, 14, 0, 31, 14, 31, 0xe8dec8, 1);
  g.box(0, 15, 0, 31, 15, 31, 0xc2b7a3, 1);
  g.box(30, 15, 0, 31, 15, 31, 0xdcd3c1, 1);
}

function buildArcadeDetailed(g, W, H, D, vs, lod) {

  const pal = {
    // Palace limestone ashlar, pale marble paving & dark slate trim
    stoneBase: paint('ashlar', 0xc2b7a3),
    stoneLight: paint('ashlar', 0xdcd3c1),
    stoneWarm: paint('ashlar', 0xb3a58e),
    stoneDark: paint('ashlar', 0x7e766b),
    slateRecess: paint('ashlar', 0x52575e),
    pavingPale: paint('ashlar', 0xe2dbd0),

    // Coffered gallery soffit plaster & dark timber ceiling beams
    plasterVault: paint('plaster', 0xe8dec8),
    plasterShade: paint('plaster', 0xc8bca3),
    cedarBeam: paint('timber', 0x5c3c24),

    // Cast-bronze wall sconce brackets, column collars & gilded ceiling rosettes
    bronzeDark: paint('metal', 0x453b2c),
    bronzeMid: paint('metal', 0x7d653c),
    brassBright: paint('metal', 0xd6ad4f),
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

  // 1. Grounded 8m x 8m Arcade Gallery Stone Paving (y = 0.0..0.2m, bufMinY = 0)
  const floorTopY = Math.max(0, toY(0.2) - 1);
  for (let iz = 0; iz < D; iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const onRunnerEdge =
        (xm >= -2.65 && xm <= -2.42) || (xm >= 2.42 && xm <= 2.65);
      const onDiamond =
        Math.abs(xm) + Math.abs(((zm + 6) % 4) - 2) <= 0.48;

      let floorFn;
      let mat = 1;
      if (onDiamond) {
        floorFn = pal.brassBright;
      } else if (onRunnerEdge) {
        floorFn = pal.slateRecess;
      } else {
        const tu = Math.floor((xm + 4) / 0.8);
        const tv = Math.floor((zm + 4) / 0.8);
        floorFn = ((tu + tv) & 1) === 0 ? pal.pavingPale : pal.stoneLight;
        if (xm < -2.65 || xm > 2.65) {
          floorFn = ((tu + tv) & 1) === 0 ? pal.stoneBase : pal.stoneWarm;
        }
      }

      for (let iy = 0; iy <= floorTopY; iy += 1) {
        if (iy === 0 && floorTopY > 0) {
          g.set(ix, iy, iz, pal.stoneDark(ix, iy, iz), 1);
        } else {
          g.set(ix, iy, iz, floorFn(ix, iy, iz), mat);
        }
      }
    }
  }

  // 2. Outer Solid Ashlar Stone Wall (-X: x = -4.0..-3.25m) with Blind Arch Niches & Bronze Sconces
  boxM(-4.0, 0.2, -4.0, -3.25, 0.9, 4.0, pal.stoneDark, 1);
  boxM(-4.0, 0.9, -4.0, -3.25, 3.65, 4.0, pal.stoneBase, 1);
  // Moulded stone dado belt course along interior face of -X wall
  boxM(-3.32, 0.85, -4.0, -3.14, 0.98, 4.0, pal.stoneLight, 1);

  // Three recessed blind-arch niches carved into the interior face of the -X wall
  const nicheCenters = [-2.4, 0.0, 2.4];
  const ixNiche0 = toX(-3.62);
  const ixNiche1 = clampInt(toX(-3.18) - 1, ixNiche0, W - 1);
  for (const cz of nicheCenters) {
    const halfW = 0.72;
    const sillY = 1.0;
    const springY = 2.05;
    const archR = halfW;

    for (let iz = toZ(cz - halfW); iz < toZ(cz + halfW); iz += 1) {
      const zm = (iz + 0.5) * vs - 4;
      const dz = zm - cz;
      const topY =
        Math.abs(dz) <= archR
          ? springY + Math.sqrt(Math.max(0, archR * archR - dz * dz))
          : springY;
      const iy0 = toY(sillY);
      const iy1 = clampInt(toY(topY) - 1, iy0, H - 1);
      g.clearBox(ixNiche0, iy0, iz, ixNiche1, iy1, iz);

      // Dark slate recessed back panel inside the blind niche
      if (ixNiche0 > 0) {
        g.box(ixNiche0 - 1, iy0, iz, ixNiche0 - 1, iy1, iz, pal.slateRecess, 1);
      }

      // Proud pale limestone blind-arch archivolt ring
      const iyArch0 = clampInt(toY(topY), 0, H - 1);
      const iyArch1 = clampInt(toY(topY + 0.18), 0, H - 1);
      const ixRing0 = toX(-3.32);
      const ixRing1 = toX(-3.14) - 1;
      if (iyArch1 >= iyArch0 && ixRing1 >= ixRing0) {
        g.box(ixRing0, iyArch0, iz, ixRing1, iyArch1, iz, pal.stoneLight, 1);
      }
    }

    // Carved niche shelf sill & side pilasters
    boxM(-3.65, 0.92, cz - halfW - 0.12, -3.1, 1.04, cz + halfW + 0.12, pal.stoneLight, 1);
  }

  // Four engaged ashlar pilasters along -X wall with unlit cast-bronze wall sconce brackets
  for (const pz of [-3.75, -1.2, 1.2, 3.75]) {
    boxM(-3.35, 0.2, pz - 0.24, -3.02, 0.72, pz + 0.24, pal.stoneDark, 1);
    boxM(-3.32, 0.72, pz - 0.18, -3.08, 3.1, pz + 0.18, pal.stoneLight, 1);
    boxM(-3.35, 3.1, pz - 0.25, -2.98, 3.36, pz + 0.25, pal.stoneWarm, 1);

    // Unlit cast-bronze wall sconce bracket on the two inner pilasters
    if (lod <= 1 && Math.abs(pz) < 2.0) {
      boxM(-3.12, 1.92, pz - 0.1, -2.98, 2.38, pz + 0.1, pal.bronzeDark, 1);
      boxM(-3.04, 2.04, pz - 0.06, -2.68, 2.16, pz + 0.06, pal.bronzeMid, 1);
      boxM(-2.82, 2.16, pz - 0.12, -2.62, 2.28, pz + 0.12, pal.brassBright, 1);
      // Unlit wax-pillar sconce cup (no emissive or flame voxels)
      boxM(-2.78, 2.28, pz - 0.06, -2.66, 2.48, pz + 0.06, pal.pavingPale, 1);
    }
  }

  // 3. Courtyard-Facing Wide Open Archway (+X: x = 3.2..4.0m) with Unobstructed Central Passage
  // Solid spandrel & arch masonry block carved with one wide 4.8m courtyard_open arch (z = -2.4..+2.4)
  boxM(3.25, 2.35, -4.0, 4.0, 3.65, 4.0, pal.stoneBase, 1);

  const ixArch0 = toX(3.15);
  const ixArch1 = W - 1;
  const halfSpan = 2.4;
  const springY = 2.45;
  for (let iz = toZ(-halfSpan); iz < toZ(halfSpan); iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    const t = Math.min(1, Math.abs(zm) / halfSpan);
    const topY = springY + 0.95 * (1 - t * t);
    const iy0 = toY(0.2);
    const iy1 = clampInt(toY(topY) - 1, iy0, H - 1);
    g.clearBox(ixArch0, iy0, iz, ixArch1, iy1, iz);

    // Carved limestone voussoir arch ring & bronze keystone at crown
    const iyRing0 = clampInt(toY(topY), 0, H - 1);
    const iyRing1 = clampInt(toY(topY + 0.2), 0, H - 1);
    const isKey = Math.abs(zm) <= 0.22;
    if (iyRing1 >= iyRing0) {
      g.box(
        toX(3.22),
        iyRing0,
        iz,
        W - 1,
        iyRing1,
        iz,
        isKey ? pal.brassBright : pal.stoneLight,
        1,
      );
    }
  }

  // Low pierced stone flank balustrades ONLY outside the 4.4m courtyard_open portal (|z| in 2.45..3.35)
  for (const [bz0, bz1] of [[-3.35, -2.45], [2.45, 3.35]]) {
    boxM(3.38, 0.2, bz0, 3.88, 0.36, bz1, pal.stoneDark, 1);
    boxM(3.34, 0.74, bz0, 3.92, 0.88, bz1, pal.stoneLight, 1);
    if (lod <= 1) {
      for (let bz = bz0 + 0.2; bz <= bz1 - 0.15; bz += 0.35) {
        boxM(3.48, 0.36, bz - 0.08, 3.78, 0.74, bz + 0.08, pal.stoneWarm, 1);
      }
    }
  }

  // Two monumental courtyard arcade piers at z = -3.65, +3.65 (leaving central +X portal 100% open)
  for (const pz of [-3.65, 3.65]) {
    // Stepped stone plinth
    boxM(3.18, 0.2, pz - 0.4, 4.0, 0.65, pz + 0.4, pal.stoneDark, 1);
    boxM(3.24, 0.65, pz - 0.34, 3.94, 0.82, pz + 0.34, pal.stoneLight, 1);
    // Robust octagonal/square stone column shaft
    boxM(3.32, 0.82, pz - 0.26, 3.86, 2.02, pz + 0.26, pal.stoneLight, 1);
    // Bronze necking collar & flared limestone impost capital
    boxM(3.26, 1.96, pz - 0.3, 3.92, 2.08, pz + 0.3, pal.bronzeMid, 1);
    boxM(3.18, 2.08, pz - 0.38, 4.0, 2.34, pz + 0.38, pal.stoneWarm, 1);
  }

  // 4. North-South Transverse Stone Vault Ribs (z = -3.75, 0.0, +3.75) keeping +-Z walkways open
  // Leaves 6.0m wide x 3.05m tall clear gallery passage along +-Z (exceeding 4.4m x 3.0m portal)
  for (const rz of [-3.75, 0.0, 3.75]) {
    const halfW = 3.05;
    const springY = 3.05;
    const rise = 0.45;
    const iz0 = clampInt(toZ(rz - 0.24), 0, D - 1);
    const iz1 = clampInt(toZ(rz + 0.24) - 1, 0, D - 1);
    for (let ix = toX(-3.25); ix < toX(3.25); ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const t = Math.min(1, Math.abs(xm) / halfW);
      const soffitY = springY + rise * (1 - t * t);
      const iyBot = clampInt(toY(soffitY), 0, H - 1);
      const iyTop = clampInt(toY(3.72) - 1, iyBot, H - 1);
      const isCrown = Math.abs(xm) <= 0.18;
      for (let iy = iyBot; iy <= iyTop; iy += 1) {
        const isEdge = iy === iyBot;
        const fn = isEdge && isCrown ? pal.brassBright : isEdge ? pal.stoneLight : pal.stoneBase;
        const mat = 1;
        for (let iz = iz0; iz <= iz1; iz += 1) {
          g.set(ix, iy, iz, fn(ix, iy, iz), mat);
        }
      }
    }
  }

  // 5. Coffered Gallery Ceiling & Flat Stackable Stone Floor Deck + Stepped Cornice (y = 3.55..4.0m)
  // Warm plaster ceiling deck & cedar longitudinal ceiling ribs
  boxM(-4.0, 3.58, -4.0, 4.0, 3.74, 4.0, pal.plasterVault, 1);
  for (const bx of [-1.8, 0.0, 1.8]) {
    boxM(bx - 0.14, 3.48, -3.7, bx + 0.14, 3.62, 3.7, pal.cedarBeam, 1);
  }
  // Gilded bronze ceiling medallions centered in the two vaulted bays (z = -1.85, +1.85)
  for (const mz of [-1.85, 1.85]) {
    if (lod <= 1) boxM(-0.32, 3.44, mz - 0.32, 0.32, 3.6, mz + 0.32, pal.brassBright, 1);
  }

  // Flat stackable upper stone deck reaching y = 4.0m across the full 8m x 8m envelope
  boxM(-4.0, 3.74, -4.0, 4.0, 4.0, 4.0, pal.stoneBase, 1);
  // Stepped carved limestone courtyard cornice molding along +X eaves (x = 3.45..4.0m)
  boxM(3.45, 3.66, -4.0, 4.0, 3.84, 4.0, pal.stoneLight, 1);
  boxM(3.65, 3.84, -4.0, 4.0, 4.0, 4.0, pal.stoneWarm, 1);

  if (lod === 0) {
    const leftRelief = wallFrame(g, 'left', 4);
    steppedPier(leftRelief, { center: 4, base: 2, spring: 30, half: 2, stone: pal.stoneBase, trim: pal.stoneLight });
    steppedPier(leftRelief, { center: 75, base: 2, spring: 30, half: 2, stone: pal.stoneBase, trim: pal.stoneLight });
  }
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_arcade_walk_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.1 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 4.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_arcade_walk_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.1 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -4.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_arcade_courtyard_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.1, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.5, y: 0.2, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_arcade_bronze_sconce',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.2, z: -1.2 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.72, y: 2.38, z: -1.2 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0.2, z: -1.2 }), yaw: Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'arcade_walk_south', kind: 'door', socket: 'sock_arcade_walk_south', at: Object.freeze([0.0, 0.2, 4.0]) }),
    Object.freeze({ id: 'arcade_walk_north', kind: 'door', socket: 'sock_arcade_walk_north', at: Object.freeze([0.0, 0.2, -4.0]) }),
    Object.freeze({ id: 'arcade_courtyard_east', kind: 'door', socket: 'sock_arcade_courtyard_east', at: Object.freeze([4.0, 0.2, 0.0]) }),
    Object.freeze({ id: 'arcade_bronze_sconce', kind: 'light', socket: 'sock_arcade_bronze_sconce', at: Object.freeze([-2.72, 2.38, -1.2]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'palace_arcade_zone', floorId: 0, kind: 'corridor', x: 0, z: 0, hx: 3.25, hz: 3.5, floorY: 0, ceiling: 3.55 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'palace_arcade_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar_stone' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'weathered_stone' }),
  ]),
});

/**
 * Builds the 8m x 4m x 8m stackable palace courtyard arcade bay at the requested LOD.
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
  if (lod === 2) buildArcadeLod2(g);
  else buildArcadeDetailed(g, W, H, D, vs, lod);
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
  name: '宫城双列廊院拱廊跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
