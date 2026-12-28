/**
 * @file src/content/packs/buildings_civic/regional_monasteries_and_libraries/mon_morningstar_dawn_chorister_belfry.js
 * Morningstar Dawn Chorister Belfry (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (5.40m W x 7.20m H x 5.40m D -> 108 x 144 x 108 vox):
 * - Chamfered meadow flagstone plaza with corner wildflower planters & climbing ivy tendrils
 * - Cream-limestone & honey-plaster civic belltower with alternating corner quoins,
 *   unobstructed arched doorway (1.15m clear width!) & hanging royal dawn choir banners
 * - Four deeply recessed circular rose windows with gilded-brass 8-petal sunburst tracery
 *   and luminous stained glazing backed with warm dawn glow
 * - Open arched upper belfry housing a gleaming suspended gilded-bronze dawn-bell on oak yoke
 * - Steep terracotta barrel-tile pyramid roof crowned with a wrought-iron sunburst finial at 7.20m
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishMonasteryHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './monastery_helpers.js';

export const entryId = 'mon_morningstar_dawn_chorister_belfry';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.15; // 23 vox unobstructed arched doorway

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'glass',
  'fabric',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawRoseWindow(g, cx, cy, wallPos, axis, dir, ashlarFn, brassFn, glassFn, dawnGlow) {
  // axis = 'z' (front/rear wall, face at wallPos) or 'x' (side wall)
  const R = 10;
  for (let dv = -R - 2; dv <= R + 2; dv += 1) {
    for (let du = -R - 2; du <= R + 2; du += 1) {
      const d = Math.hypot(du, dv);
      const y = cy + dv;
      const setAt = (depthOff, col, mat) => {
        const dPos = wallPos + dir * depthOff;
        if (axis === 'z') g.set(cx + du, y, dPos, col, mat);
        else g.set(dPos, y, cx + du, col, mat);
      };
      const clearAt = (depthOff) => {
        const dPos = wallPos + dir * depthOff;
        if (axis === 'z') g.clear(cx + du, y, dPos);
        else g.clear(dPos, y, cx + du);
      };

      if (d <= R + 2.0 && d > R - 0.6) {
        // Dressed cream-limestone circular arch voussoir surround projecting +1
        setAt(1, ashlarFn(cx + du, y, wallPos), 'ashlar');
        setAt(0, ashlarFn(cx + du, y, wallPos), 'ashlar');
        setAt(-1, ashlarFn(cx + du, y, wallPos), 'ashlar');
      } else if (d <= R - 0.6) {
        // Clear recess pocket cleanly
        clearAt(1);
        clearAt(0);
        clearAt(-1);
        clearAt(-2);
        // Back wall luminous dawn-amber glow seated safely inside stone rim
        setAt(-3, dawnGlow(cx + du, y, wallPos), 'emissive_rune');
        // Recessed leaded stained glass pane across full inscribed circle
        setAt(-2, glassFn(cx + du, y, wallPos), 'glass');
        // Gilded brass 8-petal sunburst radial tracery (2-vox-safe!)
        const isRing = d >= R - 2.1 || (d >= 3.2 && d <= 4.3);
        const isCardinal = Math.abs(du) <= 0.8 || Math.abs(dv) <= 0.8;
        const isDiag = Math.abs(Math.abs(du) - Math.abs(dv)) <= 0.9;
        if (isRing || isCardinal || isDiag || d <= 1.8) {
          setAt(0, brassFn(cx + du, y, wallPos), 'brass');
          setAt(-1, brassFn(cx + du, y, wallPos), 'brass');
        }
      }
    }
  }
}

function drawWallSconce(g, sx, sy, sz, dirZ, ironFn, brassFn, dawnGlow) {
  drawBeam6(g, sx, sy, sz, sx, sy, sz + dirZ * 3, ironFn, 'iron', 1, 1, 1);
  fillBox(g, sx - 1, sy + 1, sz + dirZ * 3, sx + 2, sy + 2, sz + dirZ * 5, brassFn, 'brass');
  fillBox(g, sx, sy + 3, sz + dirZ * 4, sx + 1, sy + 6, sz + dirZ * 5, dawnGlow, 'emissive_rune');
  fillBox(g, sx - 1, sy + 7, sz + dirZ * 3, sx + 2, sy + 7, sz + dirZ * 5, ironFn, 'iron');
}

function buildGrid() {
  // Exact occupied target bounds: X = 4..111 (108 = 5.40m), Y = 0..143 (144 = 7.20m), Z = 4..111 (108 = 5.40m)
  const g = new VoxelCraftGrid(116, 152, 116, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 111;
  const zMin = 4;
  const zMax = 111;
  const cx = 58;
  const cz = 58;

  // Orthogonal cause-driven Kingdom of Morningstar civic painters
  const cobbleXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x9b978d,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x625e56,
    variation: 0.08,
    seed: 809,
  });
  const limestoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xebe0c9,
    plane: 'xy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0xbcae93,
    variation: 0.06,
    seed: 811,
  });
  const limestoneZY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe4d8c0,
    plane: 'zy',
    courseH: 6,
    blockW: 11,
    mortarHex: 0xb5a68b,
    variation: 0.06,
    seed: 821,
  });
  const limestoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe2d5bc,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0xb4a489,
    variation: 0.05,
    seed: 823,
  });
  const quoinCol = (x, y, z) => shadeColorHex(limestoneXY(x, y, z), (Math.floor(y / 6) % 2 === 0) ? 0.94 : 1.03);
  const honeyPlasterXY = paint('plaster', 0xf0e4c8, { plane: 'xy', variance: 0.05 });
  const honeyPlasterZY = paint('plaster', 0xe8dbc0, { plane: 'zy', variance: 0.05 });
  const oakFn = paint('timber', 0x6b472c, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.07 });
  const terracottaTile = (x, y, z) => {
    const r = Math.max(Math.abs(x - cx), Math.abs(z - cz));
    const barrel = Math.abs(x - cx) >= Math.abs(z - cz) ? (z % 4) : (x % 4);
    const h = hash2(Math.floor(x / 4), Math.floor(z / 4), 839);
    const base = h < 0.34 ? 0xa6462e : h < 0.72 ? 0xc25b3a : 0xd47148;
    const ridgeShade = barrel === 0 ? 0.84 : barrel === 2 ? 1.06 : 0.96;
    return shadeColorHex(base, ridgeShade * ((Math.floor(r) % 3 === 0) ? 0.9 : 1.03));
  };
  const dawnBronze = (x, y, z) => {
    const shine = Math.sin(x * 0.25 + y * 0.22 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0xb8862b, 0xf2d36b, shine * 0.78 + 0.16);
  };
  const ironFn = paint('metal', 0x2a2f36, { variance: 0.06 });
  const roseGlass = (x, y, z) => {
    const d = Math.hypot((x + z) % 20 - 10, y - 66);
    if (d < 4) return 0xf2c85b; // golden dawn core
    return lerpColorHex(0x649ec9, 0xefb86b, ((Math.sin(x * 0.3 + y * 0.3) * 0.5) + 0.5) * 0.7);
  };
  const royalBlue = (x, y, z) => lerpColorHex(0x214a7a, 0x356aa6, Math.sin(y * 0.24) * 0.5 + 0.5);
  const dawnGold = (x, y, z) => lerpColorHex(0xc9962a, 0xe8be4f, Math.sin(y * 0.3) * 0.5 + 0.5);
  const meadowIvy = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 853);
    return h > 0.62 ? 0x4c803f : h > 0.3 ? 0x34622e : 0x224420;
  };
  const meadowFlower = (x, y, z) => {
    const h = hash2(x >> 1, z >> 1, 857);
    if (h < 0.35) return 0xedc84e;
    if (h < 0.68) return 0xebe6d2;
    return 0xe0899c;
  };
  const dawnGlow = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.4 + z * 0.3) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff5c0 : p > 0.3 ? 0xffcb57 : 0xe08a24;
  };

  // ---------------------------------------------------------------------------
  // 1. Chamfered Meadow Flagstone Plaza & Wildflower Corner Planters (y = 0..6)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const ex = Math.min(x - xMin, xMax - x);
      const ez = Math.min(z - zMin, zMax - z);
      if (ex < 11 && ez < 11 && ex + ez < 11) continue;
      const isCurb = ex <= 2 || ez <= 2;
      g.set(x, 0, z, isCurb ? limestoneXZ(x, 0, z) : cobbleXZ(x, 0, z), isCurb ? 'ashlar' : 'stone');
      g.set(x, 1, z, isCurb ? limestoneXZ(x, 1, z) : cobbleXZ(x, 1, z), isCurb ? 'ashlar' : 'stone');
      if (ex >= 12 && ez >= 12) {
        g.set(x, 2, z, cobbleXZ(x, 2, z), 'stone');
        g.set(x, 3, z, limestoneXZ(x, 3, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, limestoneXZ, 'ashlar');

  // Four low meadow wildflower stone planters framing plaza corners
  for (const [px, pz] of [[20, 20], [96, 20], [20, 96], [96, 96]]) {
    fillBox(g, px - 5, 2, pz - 5, px + 5, 8, pz + 5, limestoneXY, 'ashlar');
    fillBox(g, px - 6, 8, pz - 6, px + 6, 9, pz + 6, limestoneXZ, 'ashlar');
    fillEllipsoid(g, px, 11, pz, 5.2, 3.0, 5.2, meadowIvy, 'foliage');
    for (const [ox, oz] of [[-2, 1], [2, -1], [0, 3], [-1, -2], [3, 2]]) {
      fillBox(g, px + ox, 12, pz + oz, px + ox + 1, 13, pz + oz + 1, meadowFlower, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Cream-Limestone Lower Tower Base (y = 4..49, 2.80m square + buttresses)
  // ---------------------------------------------------------------------------
  const bx0 = 30;
  const bx1 = 86;
  const bz0 = 30;
  const bz1 = 86;
  const floorY = 6;
  fillBox(g, bx0 - 2, 2, bz0 - 2, bx1 + 2, 14, bz1 + 2, (x, y, z) => (
    x <= bx0 || x >= bx1 ? limestoneZY(x, y, z) : limestoneXY(x, y, z)
  ), 'ashlar');
  fillBox(g, bx0, 15, bz0, bx1, 48, bz1, (x, y, z) => (
    x <= bx0 + 3 || x >= bx1 - 3 ? honeyPlasterZY(x, y, z) : honeyPlasterXY(x, y, z)
  ), 'plaster');
  // Hollow choir vestibule interior cleanly
  g.clearBox(bx0 + 5, floorY + 1, bz0 + 5, bx1 - 5, 48, bz1 - 5);
  fillBox(g, bx0 + 4, 4, bz0 + 4, bx1 - 4, floorY, bz1 - 4, oakFn, 'timber');

  // Stepped front threshold stairs (+Z) leading straight to arched doorway
  fillBox(g, cx - 14, 2, bz1 + 1, cx + 14, 4, bz1 + 8, limestoneXZ, 'ashlar');
  fillBox(g, cx - 12, 4, bz1 + 1, cx + 12, floorY, bz1 + 4, limestoneXZ, 'ashlar');

  // Alternating corner dressed-limestone buttresses & quoins
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const qx = sx < 0 ? bx0 - 3 : bx1 - 2;
      const qz = sz < 0 ? bz0 - 3 : bz1 - 2;
      fillBox(g, qx, 2, qz, qx + 5, 49, qz + 5, quoinCol, 'ashlar');
      fillBox(g, qx - 1, 47, qz - 1, qx + 6, 49, qz + 6, limestoneXZ, 'ashlar');
      // Natural climbing meadow ivy with clustered leaves & blossoms hugging front corner buttresses
      if (sz > 0) {
        const ix = qx + (sx < 0 ? 1 : 4);
        drawBeam6(g, ix, 4, qz + 5, ix, 26, qz + 5, meadowIvy, 'foliage', 1, 0, 1);
        for (const ly of [8, 15, 22]) {
          fillEllipsoid(g, ix, ly, qz + 6, 2.3, 2.1, 1.5, ly === 15 ? meadowFlower : meadowIvy, 'foliage');
        }
      }
    }
  }
  // Carved stringcourse belt molding at y = 48..50
  fillBox(g, bx0 - 3, 48, bz0 - 3, bx1 + 3, 50, bz1 + 3, limestoneXZ, 'ashlar');
  g.clearBox(bx0 + 5, 48, bz0 + 5, bx1 - 5, 50, bz1 - 5);

  // Front Arched Doorway (+Z): dx = 47..69 -> 23 vox = 1.15m clear (>= 1.00m!)
  const dx0 = 47;
  const dx1 = 69;
  const dy0 = floorY + 1;
  const dy1 = 44; // 38 vox = 1.90m, arch crown 44 -> 2.20m clear!
  g.clearBox(dx0, dy0, bz1 - 6, dx1, 36, bz1 + 5);
  for (let x = dx0; x <= dx1; x += 1) {
    const t = (x - cx) / 11;
    const archTop = Math.round(35 + Math.sqrt(Math.max(0, 1 - t * t)) * 9);
    g.clearBox(x, dy0, bz1 - 6, x, archTop, bz1 + 5);
  }
  // Dressed limestone projecting stepped portal arch voussoirs
  fillBox(g, dx0 - 3, dy0, bz1 - 1, dx0 - 1, 36, bz1 + 2, limestoneXY, 'ashlar');
  fillBox(g, dx1 + 1, dy0, bz1 - 1, dx1 + 3, 36, bz1 + 2, limestoneXY, 'ashlar');
  for (let i = 0; i <= 32; i += 1) {
    const ang = Math.PI * (i / 32);
    const ax = Math.round(cx + Math.cos(ang) * 12.5);
    const ay = Math.round(35 + Math.sin(ang) * 10.5);
    fillBox(g, ax - 1, ay - 1, bz1 - 1, ax + 1, ay + 1, bz1 + 2, i % 4 === 0 ? dawnBronze : limestoneXY, i % 4 === 0 ? 'brass' : 'ashlar');
  }
  // Warm oak double choir doors swung open inward
  fillBox(g, dx0, dy0, bz1 - 16, dx0 + 2, 34, bz1 - 4, oakFn, 'timber');
  fillBox(g, dx1 - 2, dy0, bz1 - 16, dx1, 34, bz1 - 4, oakFn, 'timber');
  // Interior warm dawn choir lectern, carved oak choir backdrop screen & vertical bell-pull rope
  fillCylinder(g, cx, cz - 2, floorY + 1, 19, 3.2, oakFn, 'timber');
  fillBox(g, cx - 3, 20, cz - 4, cx + 3, 22, cz, dawnBronze, 'brass');
  fillBox(g, cx - 10, floorY + 1, bz0 + 12, cx + 10, 32, bz0 + 14, oakFn, 'timber');
  fillBox(g, cx - 10, 32, bz0 + 12, cx + 10, 34, bz0 + 14, dawnBronze, 'brass');
  drawBeam6(g, cx + 8, floorY + 1, cz + 4, cx + 8, 86, cz + 4, oakFn, 'timber', 1, 0, 1);
  // Flanking gilded brass dawn-lantern sconces beside arched doorway and rear lancet
  drawWallSconce(g, dx0 - 5, 29, bz1 + 1, 1, ironFn, dawnBronze, dawnGlow);
  drawWallSconce(g, dx1 + 5, 29, bz1 + 1, 1, ironFn, dawnBronze, dawnGlow);
  drawWallSconce(g, 46, 28, bz0 - 1, -1, ironFn, dawnBronze, dawnGlow);
  drawWallSconce(g, 70, 28, bz0 - 1, -1, ironFn, dawnBronze, dawnGlow);
  // Hanging royal golden-dawn choir banners on flanking front piers (strictly 6-connected!)
  for (const fx of [38, 78]) {
    fillBox(g, fx - 3, 43, bz1 + 1, fx + 3, 44, bz1 + 3, ironFn, 'iron');
    fillBox(g, fx - 2, 22, bz1 + 2, fx + 2, 42, bz1 + 2, (px, py, pz) => (
      px === fx || py < 26 ? dawnGold(px, py, pz) : royalBlue(px, py, pz)
    ), 'fabric');
  }

  // Side & Rear recessed arched lancet windows (+/-X, -Z)
  for (const [wx, dir] of [[bx0, -1], [bx1, 1]]) {
    g.clearBox(Math.min(wx, wx - dir * 5), 18, 53, Math.max(wx, wx - dir * 5), 39, 63);
    fillBox(g, wx - dir * 2, 16, 52, wx + dir * 2, 17, 64, limestoneZY, 'ashlar');
    fillBox(g, wx - dir * 2, 40, 52, wx + dir * 2, 41, 64, limestoneZY, 'ashlar');
    fillBox(g, wx - dir * 4, 18, 53, wx - dir * 4, 39, 63, dawnGlow, 'emissive_rune');
    fillBox(g, wx - dir * 2, 18, 53, wx - dir * 2, 39, 63, roseGlass, 'glass');
    fillBox(g, wx, 18, 58, wx, 39, 58, dawnBronze, 'brass');
  }
  g.clearBox(53, 18, bz0 - 1, 63, 39, bz0 + 5);
  fillBox(g, 52, 16, bz0 - 2, 64, 17, bz0 + 2, limestoneXY, 'ashlar');
  fillBox(g, 52, 40, bz0 - 2, 64, 41, bz0 + 2, limestoneXY, 'ashlar');
  fillBox(g, 53, 18, bz0 + 4, 63, 39, bz0 + 4, dawnGlow, 'emissive_rune');
  fillBox(g, 53, 18, bz0 + 2, 63, 39, bz0 + 2, roseGlass, 'glass');
  fillBox(g, 58, 18, bz0, 58, 39, bz0, dawnBronze, 'brass');

  // ---------------------------------------------------------------------------
  // 3. Mid-Tower Rose-Window Chamber (y = 50..85, ALL 4 Elevations!)
  // ---------------------------------------------------------------------------
  const mx0 = 33;
  const mx1 = 83;
  const mz0 = 33;
  const mz1 = 83;
  fillBox(g, mx0, 50, mz0, mx1, 82, mz1, (x, y, z) => (
    x <= mx0 + 3 || x >= mx1 - 3 ? limestoneZY(x, y, z) : limestoneXY(x, y, z)
  ), 'ashlar');
  g.clearBox(mx0 + 5, 51, mz0 + 5, mx1 - 5, 81, mz1 - 5);
  // Subtle honey-plaster framed corner pilasters
  for (const px of [mx0, mx1 - 2]) {
    for (const pz of [mz0, mz1 - 2]) {
      fillBox(g, px - 1, 50, pz - 1, px + 3, 82, pz + 3, quoinCol, 'ashlar');
    }
  }
  // Four heroic recessed circular Rose Windows with gilded 8-petal sunburst tracery!
  drawRoseWindow(g, cx, 66, mz1, 'z', 1, limestoneXY, dawnBronze, roseGlass, dawnGlow);
  drawRoseWindow(g, cx, 66, mz0, 'z', -1, limestoneXY, dawnBronze, roseGlass, dawnGlow);
  drawRoseWindow(g, cz, 66, mx1, 'x', 1, limestoneZY, dawnBronze, roseGlass, dawnGlow);
  drawRoseWindow(g, cz, 66, mx0, 'x', -1, limestoneZY, dawnBronze, roseGlass, dawnGlow);

  // Projecting carved corbel table & overhanging stone belfry gallery deck (y = 82..86)
  for (let i = mx0 + 4; i <= mx1 - 4; i += 6) {
    fillBox(g, i, 80, mz1 + 1, i + 2, 82, mz1 + 3, limestoneXY, 'ashlar');
    fillBox(g, i, 80, mz0 - 3, i + 2, 82, mz0 - 1, limestoneXY, 'ashlar');
    fillBox(g, mx1 + 1, 80, i, mx1 + 3, 82, i + 2, limestoneZY, 'ashlar');
    fillBox(g, mx0 - 3, 80, i, mx0 - 1, 82, i + 2, limestoneZY, 'ashlar');
  }
  fillBox(g, mx0 - 3, 82, mz0 - 3, mx1 + 3, 86, mz1 + 3, limestoneXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 4. Open Arched Upper Belfry & Gleaming Suspended Gilded Bronze Dawn-Bell!
  // ---------------------------------------------------------------------------
  const ux0 = 33;
  const ux1 = 83;
  const uz0 = 33;
  const uz1 = 83;
  // Four stout chamfered corner limestone belfry piers (6x6 vox each -> huge wide open arches!)
  for (const px of [ux0, ux1 - 6]) {
    for (const pz of [uz0, uz1 - 6]) {
      fillBox(g, px, 86, pz, px + 6, 118, pz + 6, quoinCol, 'ashlar');
      fillBox(g, px - 1, 114, pz - 1, px + 7, 116, pz + 7, dawnBronze, 'brass');
    }
  }
  // Low carved limestone balustrade parapet curbs around all 4 belfry openings (y = 87..92)
  for (const pz of [uz0, uz1 - 2]) {
    fillBox(g, ux0 + 6, 87, pz, ux1 - 6, 91, pz + 2, limestoneXY, 'ashlar');
    fillBox(g, ux0 + 6, 91, pz - 1, ux1 - 6, 92, pz + 3, limestoneXZ, 'ashlar');
  }
  for (const px of [ux0, ux1 - 2]) {
    fillBox(g, px, 87, uz0 + 6, px + 2, 91, uz1 - 6, limestoneZY, 'ashlar');
    fillBox(g, px - 1, 91, uz0 + 6, px + 3, 92, uz1 - 6, limestoneXZ, 'ashlar');
  }
  // Soaring semicircular upper arch spandrels bridging corner piers on ALL 4 faces!
  for (let y = 106; y <= 118; y += 1) {
    const dy = y - 104;
    const archHalf = dy <= 12 ? Math.round(Math.sqrt(Math.max(0, 144 - dy * dy)) * 1.48) : 0;
    for (let u = ux0 + 6; u <= ux1 - 6; u += 1) {
      if (Math.abs(u - cx) >= archHalf) {
        fillBox(g, u, y, uz0, u, y, uz0 + 4, limestoneXY, 'ashlar');
        fillBox(g, u, y, uz1 - 4, u, y, uz1, limestoneXY, 'ashlar');
      }
    }
    for (let v = uz0 + 6; v <= uz1 - 6; v += 1) {
      if (Math.abs(v - cz) >= archHalf) {
        fillBox(g, ux0, y, v, ux0 + 4, y, v, limestoneZY, 'ashlar');
        fillBox(g, ux1 - 4, y, v, ux1, y, v, limestoneZY, 'ashlar');
      }
    }
  }
  // Heavy horizontal oak bell-yoke beam & forged iron straps spanning across inner piers
  fillBox(g, ux0 + 3, 113, cz - 3, ux1 - 3, 117, cz + 3, oakFn, 'timber');
  fillBox(g, cx - 3, 113, uz0 + 3, cx + 3, 117, uz1 - 3, oakFn, 'timber');
  fillBox(g, cx - 7, 112, cz - 4, cx + 7, 118, cz + 4, ironFn, 'iron');

  // Gleaming Suspended Gilded-Bronze Dawn-Bell (y = 95..112, visible from ALL 4 sides!)
  const bellMouthY = 95;
  const bellTopY = 112;
  for (let y = bellMouthY; y <= bellTopY; y += 1) {
    const t = (y - bellMouthY) / (bellTopY - bellMouthY); // 0 = flared lip, 1 = shoulder
    const rOut = t < 0.25
      ? 10.2 - t * 9.0
      : t < 0.78
        ? 8.0 - (t - 0.25) * 3.8
        : 6.0 - (t - 0.78) * 7.5;
    const rIn = y <= bellTopY - 4 ? Math.max(0, rOut - 2.1) : 0;
    const isBand = y === bellMouthY + 1 || y === bellTopY - 5 || y === bellTopY - 3;
    fillCylinder(g, cx, cz, y, y, rOut, (px, py, pz) => (
      isBand ? shadeColorHex(dawnBronze(px, py, pz), 1.12) : dawnBronze(px, py, pz)
    ), 'brass', rIn);
  }
  // Bronze crown cannons clamping bell solidly up into iron yoke collar
  fillBox(g, cx - 3, bellTopY, cz - 3, cx + 3, 114, cz + 3, dawnBronze, 'brass');
  // Forged-iron clapper rod & spherical striker ball (strictly 6-connected down from bell crown!)
  drawBeam6(g, cx, bellTopY - 3, cz, cx, bellMouthY - 2, cz, ironFn, 'iron', 1, 0, 1);
  fillEllipsoid(g, cx + 0.5, bellMouthY - 1, cz + 0.5, 2.3, 2.3, 2.3, ironFn, 'iron');

  // ---------------------------------------------------------------------------
  // 5. Terracotta Barrel-Tile Pyramid Roof & Wrought-Iron Sunburst Finial (117..143)
  // ---------------------------------------------------------------------------
  const roofMaxR = 32;
  const yEave = 117;
  const yPeak = 132;
  for (let y = yEave; y <= yPeak; y += 1) {
    const t = (y - yEave) / (yPeak - yEave);
    // Graceful slightly concave terracotta roof slope
    const r = Math.max(2, Math.round(roofMaxR * Math.pow(1 - t, 0.92)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const edge = Math.max(Math.abs(dx), Math.abs(dz));
        if (edge < r - 3 && y < yPeak - 1) continue;
        const isHip = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
        g.set(cx + dx, y, cz + dz, isHip ? shadeColorHex(terracottaTile(cx + dx, y, cz + dz), 0.80) : terracottaTile(cx + dx, y, cz + dz), 'tile');
      }
    }
  }
  // Exposed oak rafter tails beneath overhanging terracotta eaves + 4 dry corner limestone scrolls
  for (let k = -24; k <= 24; k += 8) {
    fillBox(g, cx + k, yEave - 1, cz - roofMaxR + 1, cx + k + 1, yEave - 1, cz - roofMaxR + 6, oakFn, 'timber');
    fillBox(g, cx + k, yEave - 1, cz + roofMaxR - 6, cx + k + 1, yEave - 1, cz + roofMaxR - 1, oakFn, 'timber');
    fillBox(g, cx - roofMaxR + 1, yEave - 1, cz + k, cx - roofMaxR + 6, yEave - 1, cz + k + 1, oakFn, 'timber');
    fillBox(g, cx + roofMaxR - 6, yEave - 1, cz + k, cx + roofMaxR - 1, yEave - 1, cz + k + 1, oakFn, 'timber');
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      fillBox(g, cx + sx * 27, yEave - 1, cz + sz * 27, cx + sx * 29, yEave, cz + sz * 29, limestoneXY, 'ashlar');
    }
  }
  // Solid internal peak timber cap grounding finial
  fillBox(g, cx - 5, yPeak - 2, cz - 5, cx + 5, yPeak, cz + 5, dawnBronze, 'brass');
  fillBox(g, cx - 3, yPeak + 1, cz - 3, cx + 3, yPeak + 2, cz + 3, dawnBronze, 'brass');

  // Majestic Wrought-Iron & Gilded-Brass Sunburst Finial reaching exact y = 143 (7.20m!)
  const sunCY = 138;
  fillBox(g, cx - 1, yPeak + 2, cz - 1, cx, 143, cz, ironFn, 'iron');
  // Circular sunburst halo + 8 radiating rays in X-Y plane (2-vox thick Z for LOD1!)
  for (let i = 0; i < 8; i += 1) {
    const a = i * (Math.PI * 0.25);
    const rx = cx + Math.cos(a) * 3.8;
    const ry = Math.min(142, sunCY + Math.sin(a) * 3.8);
    drawBeam6(g, cx - 1, sunCY, cz - 1, rx - 1, ry, cz, i % 2 === 0 ? dawnBronze : ironFn, i % 2 === 0 ? 'brass' : 'iron', 1, 0, 1);
  }
  fillBox(g, cx - 2, sunCY - 2, cz - 1, cx + 1, sunCY + 2, cz, dawnBronze, 'brass');
  fillBox(g, cx - 1, sunCY - 1, cz - 1, cx, sunCY + 1, cz, dawnGlow, 'emissive_rune');
  // Crisp finial spire apex pinned cleanly at exact y = 143!
  fillBox(g, cx - 1, 141, cz - 1, cx, 143, cz, dawnBronze, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_meadow_plaza`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.6,
      maxZ: 2.6,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_choir_vestibule`,
      minX: -1.15,
      maxX: 1.15,
      minZ: -1.15,
      maxZ: 1.15,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_belfry_gallery`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 4.35,
      bottomY: 4.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMonasteryHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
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
  name: '晨星黎明咏诗钟楼',
  nameEn: 'Morningstar Dawn Chorister Belfry',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
