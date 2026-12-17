/**
 * @file src/content/packs/complex_prototypes/cx_courtyard_hotel_turn.js
 * Pack: pack_cx_complex_prototypes
 * Courtyard hotel L-shaped gallery corner turn module (8m x 4m x 8m): patterned
 * flagstone gallery floor grounded at y = 0, twin pass-through semicircular stone
 * gallery archways on +X and +Z faces, -X turn_link passage (3.0m x 2.8m) to corner
 * stair landing, -Z corner room_entry doorway (1.6m x 2.4m), courtyard-facing carved
 * stone balustrade and timber columns with corbel capitals, and coffered beam ceiling
 * with terracotta eaves cornice across three native LOD resolutions.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';

const ID = 'cx_courtyard_hotel_turn';

export const complexMeta = Object.freeze({
  planId: 'courtyard_hotel',
  revision: 1,
  moduleId: 'turn',
  interfaceId: 'turn',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.4, 0]),
      widthM: 3.4,
      heightM: 3.0,
      role: 'gallery_link',
    }),
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.4, 4]),
      widthM: 3.4,
      heightM: 3.0,
      role: 'gallery_link',
    }),
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.4, 0]),
      widthM: 3.0,
      heightM: 2.8,
      role: 'turn_link',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.2, -4]),
      widthM: 1.6,
      heightM: 2.4,
      role: 'room_entry',
    }),
  ]),
  walkSurfaces: Object.freeze(['corner_gallery_floor']),
});

function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * Builds the 8m x 4m x 8m courtyard hotel corner gallery at the requested LOD.
 * LOD0: 80x40x80 @ 0.1m, LOD1: 40x20x40 @ 0.2m, LOD2: 20x10x20 @ 0.4m.
 */
function build(options = {}) {
  const rawLod = options?.lodLevel ?? options?.lod ?? 0;
  const lod = rawLod >= 2 ? 2 : rawLod >= 1 ? 1 : 0;
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.4;
  const W = Math.round(8 / vs);
  const H = Math.round(4 / vs);
  const D = Math.round(8 / vs);

  const g = grid(W, H, D, Math.min(0.25, vs));
  g.voxelSizeMeters = vs;

  const pal = {
    // Dressed limestone & patterned flagstone floor
    stoneBase: paint('ashlar', 0xb8aa94),
    stoneLight: paint('ashlar', 0xd1c4ad),
    stoneDark: paint('ashlar', 0x8a7d6a),
    stoneSlate: paint('ashlar', 0x676b70),
    tileTerracotta: paint('tile', 0xa85538),
    tileTerracottaDark: paint('tile', 0x7d3a24),

    // Warm hotel lime plaster
    plasterWarm: paint('plaster', 0xe3d4b8),
    plasterShade: paint('plaster', 0xc9b797),

    // Dark-oak gallery columns, ceiling beams & cedar coffers
    oakDark: paint('timber', 0x4a311e),
    oakMid: paint('timber', 0x6b482c),
    cedarMid: paint('timber', 0x8f623d),
    cedarLight: paint('timber', 0xa8784e),

    // Wrought-iron sconce brackets & unlit brass lantern frames
    ironDark: paint('metal', 0x2c3038),
    ironMid: paint('metal', 0x484f59),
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

  // 1. Grounded 8m x 8m patterned flagstone gallery floor & courtyard apron (y = 0.0 .. 0.3m)
  const floorTopY = Math.max(0, toY(0.3) - 1);
  for (let iz = 0; iz < D; iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const inCourtyardApron = xm > 2.2 && zm > 2.2;
      const topIy = inCourtyardApron ? Math.max(0, floorTopY - (lod === 0 ? 1 : 0)) : floorTopY;

      const isBorder =
        Math.abs(xm) > 3.2 ||
        Math.abs(zm) > 3.2 ||
        (Math.abs(xm - 2.0) < 0.25 && zm > -3.2) ||
        (Math.abs(zm - 2.0) < 0.25 && xm > -3.2);
      const tileU = Math.floor((xm + 4) / 0.8);
      const tileV = Math.floor((zm + 4) / 0.8);
      const checker = (tileU + tileV) & 1;

      let floorFn = checker === 0 ? pal.stoneLight : pal.stoneBase;
      if (inCourtyardApron) {
        floorFn = checker === 0 ? pal.stoneSlate : pal.stoneDark;
      } else if (isBorder) {
        floorFn = pal.stoneDark;
      } else if (lod === 0 && Math.abs(((xm + 4) % 0.8) - 0.4) < 0.12 && Math.abs(((zm + 4) % 0.8) - 0.4) < 0.12) {
        floorFn = pal.tileTerracotta;
      }

      for (let iy = 0; iy <= topIy; iy += 1) {
        const cFn = iy === 0 && topIy > 0 ? pal.stoneDark : floorFn;
        g.set(ix, iy, iz, cFn(ix, iy, iz), 1);
      }
    }
  }

  // Courtyard brass drainage grate inset in the open inner corner apron
  boxM(3.0, 0.1, 3.0, 3.6, 0.25, 3.6, pal.ironDark, 'metal');

  // 2. Outer solid hotel walls along -X (x = -4.0..-3.4) and -Z (z = -4.0..-3.4)
  boxM(-4.0, 0.3, -4.0, -3.4, 1.2, 4.0, pal.stoneBase, 1);
  boxM(-4.0, 1.2, -4.0, -3.4, 3.4, 4.0, pal.plasterWarm, 1);
  boxM(-4.0, 0.3, -4.0, 4.0, 1.2, -3.4, pal.stoneBase, 1);
  boxM(-4.0, 1.2, -4.0, 4.0, 3.4, -3.4, pal.plasterWarm, 1);

  // Molded stone dado cap rail along both outer walls
  boxM(-3.4, 1.1, -3.4, -3.25, 1.25, 3.6, pal.stoneLight, 1);
  boxM(-3.4, 1.1, -3.4, 3.6, 1.25, -3.25, pal.stoneLight, 1);

  // Half-timber dark-oak wall pilasters along -X and -Z walls
  for (const pos of [-3.4, -1.7, 1.7, 3.4]) {
    boxM(-3.5, 0.3, pos - 0.2, -3.2, 3.4, pos + 0.2, pal.oakDark, 1);
  }
  for (const pos of [-3.4, -1.2, 1.2, 3.4]) {
    boxM(pos - 0.2, 0.3, -3.5, pos + 0.2, 3.4, -3.2, pal.oakDark, 1);
  }

  // 2b. Carve -X turn_link passage (width 3.0m: z in [-1.5, +1.5], height 2.8m: y in [0.3, 3.1])
  clearBoxM(-4.0, 0.3, -1.5, -3.15, 3.1, 1.5);
  boxM(-3.65, 0.3, -1.75, -3.25, 3.15, -1.5, pal.oakDark, 1);
  boxM(-3.65, 0.3, 1.5, -3.25, 3.15, 1.75, pal.oakDark, 1);
  boxM(-3.75, 3.1, -1.8, -3.2, 3.35, 1.8, pal.stoneLight, 1);

  // 2c. Carve -Z corner room_entry doorway (width 1.6m: x in [-0.8, +0.8], height 2.4m: y in [0.3, 2.7])
  clearBoxM(-0.8, 0.3, -4.0, 0.8, 2.7, -3.15);
  boxM(-1.05, 0.3, -3.65, -0.8, 2.75, -3.25, pal.oakDark, 1);
  boxM(0.8, 0.3, -3.65, 1.05, 2.75, -3.25, pal.oakDark, 1);
  boxM(-1.15, 2.7, -3.75, 1.15, 2.95, -3.2, pal.stoneLight, 1);

  // 3. Twin pass-through gallery archways on +X (x = 3.3..4.0) and +Z (z = 3.3..4.0)
  boxM(3.3, 0.3, -3.4, 4.0, 3.4, 2.4, pal.stoneBase, 1);
  boxM(-3.4, 0.3, 3.3, 2.4, 3.4, 4.0, pal.stoneBase, 1);

  // Carve +X and +Z gallery portal archways (width 3.4m, clear height 3.0m from y=0.3 to y=3.3)
  clearBoxM(3.2, 0.3, -1.7, 4.0, 2.1, 1.7);
  const archR = 1.7;
  const archSpringY = 1.6;
  for (let iy = toY(archSpringY); iy < toY(3.3); iy += 1) {
    const ym = (iy + 0.5) * vs;
    const dy = ym - archSpringY;
    if (dy >= archR) continue;
    const span = Math.sqrt(Math.max(0, archR * archR - dy * dy));
    clearBoxM(3.2, ym - vs * 0.5, -span, 4.0, ym + vs * 0.5, span);
    clearBoxM(-span, ym - vs * 0.5, 3.2, span, ym + vs * 0.5, 4.0);
  }
  clearBoxM(-1.7, 0.3, 3.2, 1.7, 2.1, 4.0);

  // Dressed limestone arch voussoir trim & sandstone keystone over both +X and +Z portals
  for (let i = 0; i <= 16; i += 1) {
    const ang = (i / 16) * Math.PI;
    const u = Math.cos(ang) * (archR + 0.15);
    const vy = archSpringY + Math.sin(ang) * (archR + 0.15);
    const isKey = i >= 7 && i <= 9;
    const vFn = isKey ? pal.tileTerracotta : i % 2 === 0 ? pal.stoneLight : pal.stoneDark;
    boxM(3.25, vy - 0.12, u - 0.14, 4.0, vy + 0.12, u + 0.14, vFn, 1);
    boxM(u - 0.14, vy - 0.12, 3.25, u + 0.14, vy + 0.12, 4.0, vFn, 1);
  }

  // 4. Courtyard-facing timber corner column, carved stone balustrade & corbel capitals
  boxM(1.9, 0.3, 1.9, 2.5, 0.8, 2.5, pal.stoneLight, 1);
  boxM(2.0, 0.8, 2.0, 2.4, 3.2, 2.4, pal.oakMid, 1);
  boxM(1.7, 3.0, 2.0, 2.7, 3.3, 2.4, pal.oakDark, 1);
  boxM(2.0, 3.0, 1.7, 2.4, 3.3, 2.7, pal.oakDark, 1);

  // Carved limestone balustrades facing the open courtyard
  boxM(2.05, 0.3, 2.5, 2.35, 0.45, 3.9, pal.stoneDark, 1);
  boxM(2.0, 1.0, 2.5, 2.4, 1.15, 3.9, pal.stoneLight, 1);
  boxM(2.5, 0.3, 2.05, 3.9, 0.45, 2.35, pal.stoneDark, 1);
  boxM(2.5, 1.0, 2.0, 3.9, 1.15, 2.4, pal.stoneLight, 1);

  const balusterCoords = lod === 2 ? [2.8, 3.5] : [2.7, 3.1, 3.5, 3.8];
  for (const bc of balusterCoords) {
    boxM(2.1, 0.45, bc - 0.1, 2.3, 1.0, bc + 0.1, pal.stoneBase, 1);
    boxM(bc - 0.1, 0.45, 2.1, bc + 0.1, 1.0, 2.3, pal.stoneBase, 1);
  }
  boxM(1.95, 0.3, 3.65, 2.45, 1.25, 4.0, pal.stoneLight, 1);
  boxM(3.65, 0.3, 1.95, 4.0, 1.25, 2.45, pal.stoneLight, 1);

  // 5. Coffered timber ceiling beams, cedar ceiling deck & stepped terracotta eaves cornice (y = 3.2..4.0m)
  for (const bPos of [-3.4, -1.6, 0.0, 1.8, 3.4]) {
    boxM(-3.6, 3.2, bPos - 0.15, 2.4, 3.5, bPos + 0.15, pal.oakDark, 1);
    boxM(bPos - 0.15, 3.2, -3.6, bPos + 0.15, 3.5, 2.4, pal.oakDark, 1);
  }
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const xm = -3.4 + t * 5.6;
    boxM(xm - 0.18, 3.2, xm - 0.18, xm + 0.18, 3.5, xm + 0.18, pal.oakMid, 1);
  }

  boxM(-4.0, 3.5, -4.0, 4.0, 3.7, 2.6, pal.cedarMid, 1);
  boxM(-4.0, 3.5, -4.0, 2.6, 3.7, 4.0, pal.cedarMid, 1);

  boxM(-4.0, 3.7, -4.0, 4.0, 3.88, 2.9, pal.tileTerracotta, 1);
  boxM(-4.0, 3.7, -4.0, 2.9, 3.88, 4.0, pal.tileTerracotta, 1);
  boxM(-4.0, 3.85, -4.0, 4.0, 4.0, 2.4, pal.tileTerracottaDark, 1);
  boxM(-4.0, 3.85, -4.0, 2.4, 4.0, 4.0, pal.tileTerracottaDark, 1);

  // 6. Wrought-iron wall sconce brackets & unlit brass lantern cages flanking the -X and -Z portals
  const sconces = [
    { x: -3.2, y: 2.3, z: -2.1, dirX: 1, dirZ: 0 },
    { x: -3.2, y: 2.3, z: 2.1, dirX: 1, dirZ: 0 },
    { x: -1.6, y: 2.3, z: -3.2, dirX: 0, dirZ: 1 },
    { x: 1.6, y: 2.3, z: -3.2, dirX: 0, dirZ: 1 },
  ];
  for (const sc of sconces) {
    boxM(sc.x - 0.12, sc.y - 0.2, sc.z - 0.12, sc.x + 0.12, sc.y + 0.2, sc.z + 0.12, pal.ironDark, 'metal');
    const tipX = sc.x + sc.dirX * 0.35;
    const tipZ = sc.z + sc.dirZ * 0.35;
    boxM(
      Math.min(sc.x, tipX) - 0.06,
      sc.y,
      Math.min(sc.z, tipZ) - 0.06,
      Math.max(sc.x, tipX) + 0.06,
      sc.y + 0.12,
      Math.max(sc.z, tipZ) + 0.06,
      pal.ironMid,
      'metal'
    );
    boxM(tipX - 0.14, sc.y + 0.1, tipZ - 0.14, tipX + 0.14, sc.y + 0.36, tipZ + 0.14, pal.brassMid, 'metal');
    if (lod === 0) {
      boxM(tipX - 0.08, sc.y + 0.36, tipZ - 0.08, tipX + 0.08, sc.y + 0.45, tipZ + 0.08, pal.brassBright, 'metal');
    }
  }

  const handle = buildCraftAssetHandle(ID, g, { lodLevel: 0 });
  handle.id = ID;
  handle.groundOffsetY = 0;
  handle.complexMeta = complexMeta;
  handle.kineticParts = [];
  return handle;
}

export default Object.freeze({
  id: ID,
  name: '庭院旅馆环廊转角跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  build,
});
