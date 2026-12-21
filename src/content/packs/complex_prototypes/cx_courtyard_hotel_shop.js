/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_shop.js
 * Pack: pack_cx_complex_prototypes
 * Courtyard hotel ground-floor street shopfront bay (8m x 4m x 8m): dressed stone
 * plinth facade on +Z with twin open timber-framed display windows, striped awning
 * canopy, wrought-iron hanging signboard bracket, central street doorway, interior
 * stone paving with woven runner, L-shaped oak sales counter, wall-mounted multi-tier
 * display shelving, rear gallery link doorway on -Z, and beamed ceiling cornice
 * across three native LOD resolutions.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';

const ID = 'cx_courtyard_hotel_shop';

export const complexMeta = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'shop',
  interfaceId: 'shop',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.3, 4]),
      widthM: 2.0,
      heightM: 2.6,
      role: 'street_shopfront',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.2, -4]),
      widthM: 1.6,
      heightM: 2.4,
      role: 'gallery_link',
    }),
  ]),
  walkSurfaces: Object.freeze(['shop_stone_floor']),
});

function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * Builds the 8m x 4m x 8m ground-floor street shopfront module at the requested LOD.
 * LOD0: 80x40x80 @ 0.10m, LOD1: 40x20x40 @ 0.20m, LOD2: 32x16x32 @ 0.25m.
 */
function buildLod2Shell(boxM, clearBoxM) {
  // Single-channel, 0.25m-aligned shopfront shell (32x16x32 -> exact 8m x 4m x 8m)
  boxM(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0xb5a892, 1);
  boxM(-4.0, 0.0, 3.25, 4.0, 0.25, 4.0, 0x61676e, 1);
  boxM(-0.75, 0.0, -3.25, 0.75, 0.25, 2.5, 0x8c2d29, 1);

  // Side party walls & rear courtyard wall (-Z)
  boxM(-4.0, 0.25, -4.0, -3.5, 1.0, 3.25, 0xb5a892, 1);
  boxM(-4.0, 1.0, -4.0, -3.5, 3.5, 3.25, 0xe6d7bc, 1);
  boxM(3.5, 0.25, -4.0, 4.0, 1.0, 3.25, 0xb5a892, 1);
  boxM(3.5, 1.0, -4.0, 4.0, 3.5, 3.25, 0xe6d7bc, 1);
  boxM(-4.0, 0.25, -4.0, 4.0, 1.0, -3.5, 0xb5a892, 1);
  boxM(-4.0, 1.0, -4.0, 4.0, 3.5, -3.5, 0xe6d7bc, 1);

  // Rear -Z gallery_link doorway (2.00m x 2.50m, cleanly enclosing declared 1.6m x 2.4m portal)
  clearBoxM(-1.0, 0.25, -4.0, 1.0, 2.75, -3.5);
  boxM(-1.25, 0.25, -4.0, -1.0, 2.75, -3.5, 0xcfc2ab, 1);
  boxM(1.0, 0.25, -4.0, 1.25, 2.75, -3.5, 0xcfc2ab, 1);
  boxM(-1.25, 2.75, -4.0, 1.25, 3.0, -3.5, 0x452d1b, 1);

  // Recessed +Z shopfront wall (z = 2.75..3.25) with 2.00m x 2.75m doorway & display bays
  boxM(-4.0, 0.25, 2.75, 4.0, 1.0, 3.25, 0xb5a892, 1);
  boxM(-4.0, 1.0, 2.75, 4.0, 3.5, 3.25, 0xe6d7bc, 1);
  clearBoxM(-1.0, 0.25, 2.75, 1.0, 3.0, 3.25);
  boxM(-1.25, 0.25, 2.75, -1.0, 3.0, 3.25, 0x452d1b, 1);
  boxM(1.0, 0.25, 2.75, 1.25, 3.0, 3.25, 0x452d1b, 1);
  for (const [wx0, wx1] of [[-3.25, -1.5], [1.5, 3.25]]) {
    clearBoxM(wx0, 1.0, 2.75, wx1, 2.75, 3.25);
    boxM(wx0, 0.75, 2.75, wx1, 1.0, 3.5, 0xcfc2ab, 1);
  }

  // Striped green-and-cream awning canopy (z = 3.25..4.00) with 2.50m clear valance height
  for (let x = -3.75, idx = 0; x < 3.75 - 1e-6; x += 0.5, idx += 1) {
    const x1 = Math.min(3.75, x + 0.5);
    const col = (idx & 1) === 0 ? 0x2a6340 : 0xede1c5;
    boxM(x, 3.25, 3.25, x1, 3.5, 3.5, col, 1);
    boxM(x, 3.0, 3.5, x1, 3.25, 4.0, col, 1);
  }
  boxM(-3.75, 2.75, 3.75, 3.75, 3.0, 4.0, 0x9e2b27, 1);
  // Hanging trade signboard silhouette on right pier
  boxM(1.25, 2.25, 3.5, 1.5, 2.75, 4.0, 0x69462a, 1);

  // Upper cedar deck, roof slab & terracotta cornice reaching y = 4.0m
  boxM(-4.0, 3.5, -4.0, 4.0, 3.75, 3.5, 0x8a5e39, 1);
  boxM(-4.0, 3.75, -4.0, 4.0, 4.0, 3.25, 0xb5a892, 1);
  boxM(-4.0, 3.75, 3.25, 4.0, 4.0, 4.0, 0xa65437, 1);
}

function build(options = {}) {
  const rawLod = options?.lodLevel ?? options?.lod ?? 0;
  const lod = rawLod >= 2 ? 2 : rawLod >= 1 ? 1 : 0;
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const W = Math.round(8 / vs);
  const H = Math.round(4 / vs);
  const D = Math.round(8 / vs);

  const g = grid(W, H, D, vs);

  const pal = {
    // Dressed limestone, street threshold & interior stone floor
    stoneBase: paint('ashlar', 0xb5a892),
    stoneLight: paint('ashlar', 0xcfc2ab),
    stoneDark: paint('ashlar', 0x877a68),
    stoneSlate: paint('ashlar', 0x61676e),

    // Warm lime plaster walls & terracotta roof cornice
    plasterWarm: paint('plaster', 0xe6d7bc),
    plasterShade: paint('plaster', 0xcab898),
    tileTerracotta: paint('tile', 0xa65437),

    // Dark-oak beams/frames, honey-oak counter & pale beechwood wall shelves
    oakDark: paint('timber', 0x452d1b),
    oakMid: paint('timber', 0x69462a),
    oakHoney: paint('timber', 0xa36f3b),
    beechShelf: paint('timber', 0xcfa267),
    cedarCeiling: paint('timber', 0x8a5e39),

    // Striped shopfront awning & interior woven runner rug
    awningGreen: paint('silk', 0x2a6340),
    awningGreenDark: paint('silk', 0x1d472d),
    awningCream: paint('silk', 0xede1c5),
    awningCrimson: paint('silk', 0x9e2b27),
    rugRed: paint('silk', 0x8c2d29),
    rugGold: paint('silk', 0xd6a447),

    // Wrought-iron brackets, signboard hanger & brass hardware
    ironDark: paint('metal', 0x2b2f36),
    ironMid: paint('metal', 0x464d57),
    brassMid: paint('metal', 0xc7983e),
    brassBright: paint('metal', 0xebd078),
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

  if (lod === 2) {
    buildLod2Shell(boxM, clearBoxM);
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

  // 1. Grounded 8m x 8m shop stone floor slab (y = 0.0 .. 0.2m, bufMinY = 0)
  const floorTopY = Math.max(0, toY(0.2) - 1);
  for (let iz = 0; iz < D; iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const onStreetApron = zm > 3.1;
      const inRunner = Math.abs(xm) < 0.7 && zm > -3.2 && zm < 2.6;
      const tileU = Math.floor((xm + 4) / 0.8);
      const tileV = Math.floor((zm + 4) / 0.8);
      const checker = (tileU + tileV) & 1;

      let floorFn = checker === 0 ? pal.stoneLight : pal.stoneBase;
      if (onStreetApron) {
        floorFn = checker === 0 ? pal.stoneSlate : pal.stoneDark;
      } else if (inRunner) {
        const isRugBorder = Math.abs(xm) > 0.52 || zm > 2.35 || zm < -2.95;
        floorFn = isRugBorder ? pal.rugGold : pal.rugRed;
      }

      for (let iy = 0; iy <= floorTopY; iy += 1) {
        g.set(ix, iy, iz, (iy === 0 && floorTopY > 0 ? pal.stoneDark : floorFn)(ix, iy, iz), 1);
      }
    }
  }

  // 2. Side party walls (-X, +X) & rear courtyard wall (-Z)
  // Lower stone dado (y = 0.2..1.1m) + warm plaster upper walls (y = 1.1..3.5m)
  boxM(-4.0, 0.2, -4.0, -3.5, 1.1, 3.2, pal.stoneBase, 1);
  boxM(-4.0, 1.1, -4.0, -3.5, 3.5, 3.2, pal.plasterWarm, 1);
  boxM(3.5, 0.2, -4.0, 4.0, 1.1, 3.2, pal.stoneBase, 1);
  boxM(3.5, 1.1, -4.0, 4.0, 3.5, 3.2, pal.plasterWarm, 1);

  // Rear courtyard wall (-Z at z = -4.0..-3.5m) with open 1.6m x 2.4m gallery link doorway
  boxM(-4.0, 0.2, -4.0, 4.0, 1.1, -3.5, pal.stoneBase, 1);
  boxM(-4.0, 1.1, -4.0, 4.0, 3.5, -3.5, pal.plasterWarm, 1);
  clearBoxM(-0.8, 0.2, -4.0, 0.8, 2.6, -3.4);
  // Rear doorway dressed stone architrave & dark-oak lintel
  boxM(-1.0, 0.2, -4.0, -0.8, 2.6, -3.45, pal.stoneLight, 1);
  boxM(0.8, 0.2, -4.0, 1.0, 2.6, -3.45, pal.stoneLight, 1);
  boxM(-1.1, 2.6, -4.0, 1.1, 2.85, -3.45, pal.oakDark, 1);

  // Half-timber corner & mid-bay oak wall posts
  for (const zPost of [-3.6, -1.2, 1.2, 3.0]) {
    boxM(-3.65, 0.2, zPost - 0.16, -3.4, 3.5, zPost + 0.16, pal.oakDark, 1);
    boxM(3.4, 0.2, zPost - 0.16, 3.65, 3.5, zPost + 0.16, pal.oakDark, 1);
  }

  // 3. Street Shopfront Facade (+Z wall at z = 2.8..3.3m)
  // Dressed ashlar stone plinth base (y = 0.2..1.0m) & warm plaster header (y = 2.8..3.5m)
  boxM(-4.0, 0.2, 2.8, 4.0, 1.0, 3.3, pal.stoneBase, 1);
  boxM(-4.0, 1.0, 2.8, 4.0, 3.5, 3.3, pal.plasterWarm, 1);

  // Carve central 2.0m x 2.6m street shopfront doorway (x in [-1.0..1.0], y in [0.2..2.8])
  clearBoxM(-1.0, 0.2, 2.7, 1.0, 2.8, 3.4);
  // Carved dark-oak door surround jambs & transom lintel
  boxM(-1.25, 0.2, 2.75, -1.0, 2.85, 3.35, pal.oakDark, 1);
  boxM(1.0, 0.2, 2.75, 1.25, 2.85, 3.35, pal.oakDark, 1);
  boxM(-1.35, 2.8, 2.75, 1.35, 3.05, 3.38, pal.oakMid, 1);

  // Twin open timber-framed display bay windows on left & right of doorway
  for (const [wx0, wx1] of [
    [-3.3, -1.4],
    [1.4, 3.3],
  ]) {
    // Open window bay carved through the shopfront wall (y = 1.0..2.7m)
    clearBoxM(wx0, 1.0, 2.7, wx1, 2.7, 3.4);
    // Projecting stone & oak exterior display sill (y = 0.9..1.05m)
    boxM(wx0 - 0.15, 0.9, 2.65, wx1 + 0.15, 1.05, 3.5, pal.stoneLight, 1);
    // Timber perimeter frame & central cross mullions
    boxM(wx0 - 0.12, 1.0, 2.85, wx0 + 0.05, 2.75, 3.3, pal.oakDark, 1);
    boxM(wx1 - 0.05, 1.0, 2.85, wx1 + 0.12, 2.75, 3.3, pal.oakDark, 1);
    boxM(wx0 - 0.12, 2.65, 2.85, wx1 + 0.12, 2.8, 3.3, pal.oakDark, 1);
    const midX = (wx0 + wx1) * 0.5;
    boxM(midX - 0.07, 1.05, 2.95, midX + 0.07, 2.65, 3.2, pal.oakMid, 1);
    boxM(wx0, 1.85, 2.95, wx1, 1.98, 3.2, pal.oakMid, 1);
    // Interior wooden display window shelf ledge
    boxM(wx0, 0.9, 2.2, wx1, 1.05, 2.85, pal.beechShelf, 1);
  }

  // 4. Striped green-and-cream shopfront awning canopy (z = 3.2..4.0m, x = -3.8..3.8m)
  const izAwn0 = toZ(3.2);
  const izAwn1 = toZ(4.0) - 1;
  const ixAwn0 = toX(-3.8);
  const ixAwn1 = toX(3.8) - 1;
  for (let ix = ixAwn0; ix <= ixAwn1; ix += 1) {
    const xm = (ix + 0.5) * vs - 4;
    const stripeIdx = Math.floor((xm + 4.0) / 0.45);
    const isGreen = stripeIdx % 2 === 0;
    const topFn = isGreen ? pal.awningGreen : pal.awningCream;
    const underFn = isGreen ? pal.awningGreenDark : pal.plasterShade;

    for (let iz = izAwn0; iz <= izAwn1; iz += 1) {
      const t = (iz - izAwn0) / Math.max(1, izAwn1 - izAwn0);
      const ySurf = 3.35 - t * 0.45;
      const iy = clampInt(toY(ySurf), 0, H - 1);
      g.set(ix, iy, iz, topFn(ix, iy, iz), 1);
      if (iy > 0) g.set(ix, iy - 1, iz, underFn(ix, iy - 1, iz), 1);
    }

    // Scalloped front awning valance along z = 4.0m with crimson lower trim
    const frontIy = clampInt(toY(2.9), 0, H - 1);
    const dropCells = lod === 0 ? 2 + ((Math.abs(ix) % 4) < 2 ? 1 : 0) : 1;
    for (let dy = 1; dy <= dropCells; dy += 1) {
      const vy = Math.max(0, frontIy - dy);
      const vFn = dy === dropCells ? pal.awningCrimson : topFn;
      g.set(ix, vy, izAwn1, vFn(ix, vy, izAwn1), 1);
    }
  }
  // Wrought-iron awning side support struts
  for (const ax of [-3.7, 3.7]) {
    boxM(ax - 0.06, 2.75, 3.25, ax + 0.06, 2.9, 3.95, pal.ironDark, 1);
  }

  // 5. Wrought-iron hanging trade signboard bracket on the right facade pier (+X, +Z)
  boxM(1.18, 2.2, 3.25, 1.32, 2.85, 3.38, pal.ironDark, 1);
  boxM(1.2, 2.7, 3.3, 1.3, 2.82, 3.98, pal.ironMid, 1);
  // Hanging carved oak trade sign plaque with brass edging
  boxM(1.18, 2.15, 3.42, 1.32, 2.62, 3.92, pal.oakMid, 1);
  boxM(1.17, 2.15, 3.42, 1.33, 2.23, 3.92, pal.brassMid, 1);
  boxM(1.17, 2.54, 3.42, 1.33, 2.62, 3.92, pal.brassMid, 1);

  // 6. Interior Furnishings: L-shaped Oak Sales Counter & Wall-Mounted Merchandise Shelves
  // L-shaped oak sales counter on the right side (leaves central aisle wide open)
  boxM(1.1, 0.2, -1.6, 3.3, 1.0, -0.9, pal.oakDark, 1);
  boxM(1.1, 0.2, -1.6, 1.8, 1.0, 0.9, pal.oakDark, 1);
  // Honey-oak overhanging countertop (y = 1.0..1.12m) with brass corner trim
  boxM(1.0, 1.0, -1.7, 3.4, 1.12, -0.8, pal.oakHoney, 1);
  boxM(1.0, 1.0, -1.7, 1.9, 1.12, 1.0, pal.oakHoney, 1);
  boxM(1.0, 1.0, 0.85, 1.15, 1.12, 1.0, pal.brassBright, 1);
  boxM(1.0, 1.0, -1.7, 1.15, 1.12, -1.55, pal.brassBright, 1);

  // Wall-mounted 3-tier display shelving along both -X and +X interior walls
  for (const [sx0, sx1, bracketX] of [
    [-3.5, -2.9, -3.05],
    [2.9, 3.5, 3.05],
  ]) {
    // Vertical oak shelf standards
    for (const sz of [-2.4, -0.6, 1.2]) {
      boxM(sx0, 0.2, sz - 0.1, sx1, 2.9, sz + 0.1, pal.oakDark, 1);
    }
    // Three clean open beechwood display shelves (y = 1.1m, 1.8m, 2.5m) with iron brackets
    for (const sy of [1.1, 1.8, 2.5]) {
      boxM(sx0, sy, -2.5, sx1, sy + 0.12, 1.3, pal.beechShelf, 1);
      if (lod < 2) {
        for (const sz of [-2.4, -0.6, 1.2]) {
          boxM(bracketX - 0.08, sy - 0.18, sz - 0.08, bracketX + 0.08, sy, sz + 0.08, pal.ironDark, 1);
        }
      }
    }
  }

  // 7. Exposed Timber Ceiling Beams, Cedar Deck & Stepped Upper Roof Cornice (y = 3.3..4.0m)
  for (const bz of [-3.4, -1.7, 0.0, 1.7, 3.1]) {
    boxM(-3.8, 3.3, bz - 0.15, 3.8, 3.6, bz + 0.15, pal.oakDark, 1);
  }
  boxM(-4.0, 3.6, -4.0, 4.0, 3.8, 3.4, pal.cedarCeiling, 1);
  // Terracotta & limestone stepped upper cornice reaching y = 4.0m across full 8m x 8m footprint
  boxM(-4.0, 3.8, -4.0, 4.0, 4.0, 3.5, pal.stoneBase, 1);
  boxM(-4.0, 3.85, 3.3, 4.0, 4.0, 4.0, pal.tileTerracotta, 1);

  // Unlit forged-iron hanging lantern hooks suspended from central ceiling beams
  for (const hz of [-1.7, 1.7]) {
    boxM(-0.08, 2.9, hz - 0.08, 0.08, 3.35, hz + 0.08, pal.ironDark, 1);
    boxM(-0.16, 2.75, hz - 0.16, 0.16, 2.95, hz + 0.16, pal.brassMid, 1);
  }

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

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_shop_street_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 5.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_shop_gallery_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -5.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -4.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_shop_sales_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.2, z: -0.3 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 1.12, z: -0.3 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.4, y: 0.2, z: -0.3 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_shop_west_display',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.2, z: -0.6 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.9, y: 1.22, z: -0.6 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.2, z: -0.6 }), yaw: -Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'shop_street_door',
      kind: 'door',
      socket: 'sock_shop_street_door',
      at: Object.freeze([0.0, 0.2, 4.0]),
    }),
    Object.freeze({
      id: 'shop_gallery_door',
      kind: 'door',
      socket: 'sock_shop_gallery_door',
      at: Object.freeze([0.0, 0.2, -4.0]),
    }),
    Object.freeze({
      id: 'shop_sales_counter',
      kind: 'counter',
      socket: 'sock_shop_sales_counter',
      at: Object.freeze([1.4, 1.12, -0.3]),
    }),
    Object.freeze({
      id: 'shop_west_display',
      kind: 'display',
      socket: 'sock_shop_west_display',
      accepts: Object.freeze(['merch', 'bottle', 'tool']),
      clearanceM: Object.freeze([0.5, 0.6, 1.2]),
      at: Object.freeze([-3.2, 1.22, -0.6]),
    }),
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
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'shop', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'stone' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'ashlar' }),
  ]),
});

export default Object.freeze({
  id: ID,
  name: '庭院旅馆首层临街商铺跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
