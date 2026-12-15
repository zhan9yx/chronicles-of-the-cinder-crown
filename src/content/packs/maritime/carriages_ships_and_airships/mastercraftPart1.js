/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 15 Carbon-01 Part 1/2 Mastercraft Upgrade (13 New Items + 1 Official Exemplar = 14/28)
 * for `pack_c11_carriages_ships_and_airships`:
 *   - Official Golden Exemplar `c11_veh_arched_merchant_wagon` (`merchantWagon.js`) is preserved 100% untouched!
 *   - 1 Articulated 5-Bone `wagon` Gilded Noble Carriage (`c11_veh_gilded_noble_carriage`, `vs = 0.028m`)
 *   - 7 Land Wagons, Stagecoaches, Ore Carts, Outing Phaetons, Caissons, Potion Carts, Troupe Vardos & Mail Gigs (`vs = 0.024m - 0.028m`)
 *   - 2 Oceangoing Brigantine Clipper & Three-Mast High-Sterncastle Galleon (`vs = 0.030m`, submerged keels)
 *   - 3 Precision Transport Props (`rule.index === 1`, `vs = 0.0074m - 0.0075m`, `max <= 1.15m`, `<= 3 DC`):
 *     Northern Dog Timber Sled, High-Altitude Sounding Aerostat Basket & Deepwell Vertical Hoist Pod.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

const MAT_SOLID = 1;
const MAT_METAL = 'forged_hardware';
const MAT_GLOW = 'emissive_lantern';

const CLIPPER_VS = 0.03;
const CLIPPER_ORIGIN_Y = -0.36; // 12 cells * 0.030m = 0.36m submerged copper-sheathed keel

const GALLEON_VS = 0.03;
const GALLEON_ORIGIN_Y = -0.45; // 15 cells * 0.030m = 0.45m submerged oak keel & rudder

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_SOLID) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

function timberGrain(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function forgedMetal(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.86));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function finalizeGroundedHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

function finalizeSubmergedVessel(id, g, ctx, originY) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += originY;
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

/**
 * Stamps a hollowed multi-spoke wood-and-iron wheel normal to the X axis,
 * grounded cleanly at `cy - radius` (typically `y = 0`) and welded to the axle.
 */
function stampSpokedWheelX(g, x0, x1, cy, cz, radius, spokeCount, tireFn, felloeFn, spokeFn, hubFn) {
  const xm = Math.round((x0 + x1) / 2);
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i * Math.PI * 2) / spokeCount;
    strand(
      g,
      [
        [xm, cy, cz],
        [xm, Math.round(cy + (radius - 2) * Math.sin(ang)), Math.round(cz + (radius - 2) * Math.cos(ang))],
      ],
      spokeFn,
      0.9,
      MAT_SOLID
    );
  }
  const ir = Math.ceil(radius) + 1;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d >= radius - 2.4 && d <= radius + 0.45) {
        const isTire = d >= radius - 0.95;
        g.box(
          x0,
          clampIdx(cy + dy, 0, g.dimY - 1),
          clampIdx(cz + dz, 0, g.dimZ - 1),
          x1,
          clampIdx(cy + dy, 0, g.dimY - 1),
          clampIdx(cz + dz, 0, g.dimZ - 1),
          isTire ? tireFn : felloeFn,
          isTire ? MAT_METAL : MAT_SOLID
        );
      }
    }
  }
  g.ellipsoid(xm, cy, cz, Math.max(2.2, (x1 - x0) * 0.8 + 1.5), 3.4, 3.4, hubFn, MAT_METAL);
}

function stampCoachLantern(g, lx, ly, lz, brassFn, glowFn) {
  g.box(lx - 2, ly - 1, lz - 2, lx + 2, ly - 1, lz + 2, brassFn, MAT_METAL);
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, MAT_GLOW);
  g.box(lx - 2, ly + 5, lz - 2, lx + 2, ly + 6, lz + 2, brassFn, MAT_METAL);
  g.set(lx, ly + 7, lz, brassFn(lx, ly + 7, lz), MAT_METAL);
}

/* ============================================================================
 * 1. ARTICULATED 5-BONE WAGON: c11_veh_gilded_noble_carriage (鎏金贵族车)
 *    Matches `/wagon|carriage/` -> 5-bone `wagon` rig + `w>=1.5m, y>=1.5m, d>=2.5m`!
 * ========================================================================== */

function buildGildedNobleCarriageV3(id, ctx) {
  const vs = 0.028;
  const { bone, complete } = rig(id, vs, 'wagon', ctx);

  const royalNavy = paint('silk', 0x1b2848);
  const crimsonVelvet = paint('silk', 0x8f1d2c);
  const ivorySilk = paint('silk', 0xf3ead8);
  const darkWalnut = timberGrain(0x4a2c1a);
  const warmMahogany = timberGrain(0x784226);
  const gildedGold = forgedMetal(0xe5b242);
  const antiqueBrass = forgedMetal(0xb88428);
  const wroughtIron = forgedMetal(0x272b36);
  const crystalGlass = paint('glaze', 0x93c5fd);
  const lanternGlow = paint('glaze', 0xffc845);

  // `root` coach chassis, C-springs, gilded royal cabin, velvet curtains, coachman box & draft poles
  bone('root', null, [0, 0, 0], [72, 92, 126], [36, 0, 63], (g, x, _y, z) => {
    const zRear = z - 36; // 27
    const zFront = z + 34; // 97

    // Forged iron transverse axles (`y = 13..16` front, `y = 15..18` rear) reaching wheel hubs at `x +- 30`
    g.box(4, 15, zRear - 2, 68, 18, zRear + 2, wroughtIron, MAT_METAL);
    g.box(4, 13, zFront - 2, 68, 16, zFront + 2, wroughtIron, MAT_METAL);

    // Gilded swan-neck longitudinal chassis beams & C-scroll suspension springs
    for (const sx of [-18, 18]) {
      const bx = x + sx;
      strand(
        g,
        [
          [bx, 24, 10],
          [bx, 18, zRear],
          [bx, 21, z],
          [bx, 16, zFront],
          [bx, 24, 108],
        ],
        gildedGold,
        2.0,
        MAT_METAL
      );
      // C-springs fore and aft
      strand(g, [[bx, 18, 15], [bx, 28, 12], [bx, 33, 20]], antiqueBrass, 1.4, MAT_METAL);
      strand(g, [[bx, 16, 102], [bx, 26, 106], [bx, 31, 98]], antiqueBrass, 1.4, MAT_METAL);
    }

    // Rear footman platform & brass-strapped mahogany luggage trunk (`z = 8..25, y = 22..38`)
    g.box(14, 21, 8, 58, 24, 26, darkWalnut);
    g.box(17, 25, 10, 55, 37, 23, warmMahogany);
    for (const tx of [21, 36, 51]) {
      g.box(tx - 1, 25, 9, tx + 1, 38, 24, gildedGold, MAT_METAL);
    }

    // Sculpted swell-sided Royal Coach Cabin (`z = 26..86, y = 22..74`)
    for (let vy = 22; vy <= 74; vy += 1) {
      const u = (vy - 22) / 52;
      const swellX = Math.round(Math.sin(u * Math.PI) * 3);
      const swellZ = Math.round(Math.sin(u * Math.PI) * 2);
      const x0 = 13 - swellX;
      const x1 = 59 + swellX;
      const z0 = 27 - swellZ;
      const z1 = 85 + swellZ;
      const bodyCol = vy <= 36 ? crimsonVelvet : vy === 37 || vy >= 72 ? gildedGold : royalNavy;
      const bodyMat = vy === 37 || vy >= 72 ? MAT_METAL : MAT_SOLID;
      g.box(x0, vy, z0, x1, vy, z1, bodyCol, bodyMat);
    }
    // Hollow coach interior saloon & install tufted crimson velvet vis-a-vis seats!
    g.clearBox(16, 26, 30, 56, 70, 82);
    g.box(16, 26, 30, 56, 34, 43, crimsonVelvet);
    g.box(16, 34, 30, 56, 46, 34, ivorySilk);
    g.box(16, 26, 69, 56, 34, 82, crimsonVelvet);
    g.box(16, 34, 78, 56, 46, 82, ivorySilk);

    // Side arched palace coach doors & beveled crystal windows (`z = 36..76, y = 44..66`) + gilded corner pilasters
    for (const s of [-1, 1]) {
      const wx = s < 0 ? 10 : 62;
      g.clearBox(s < 0 ? 9 : 55, 45, 38, s < 0 ? 17 : 63, 65, 74);
      // Recessed crystal window panes & gilded mullions
      const gx = s < 0 ? 14 : 58;
      g.box(gx, 45, 38, gx, 65, 74, crystalGlass, MAT_GLOW);
      for (const mz of [38, 50, 62, 74]) {
        g.box(gx - 1, 44, mz, gx + 1, 66, mz + 1, gildedGold, MAT_METAL);
      }
      // Gilded heraldic sunburst medallion on lower coach door (`z = 56, y = 31`)
      g.ellipsoid(wx, 31, 56, 1.5, 4.5, 5.5, gildedGold, MAT_METAL);
      // Iron & brass folding boarding step below door (`y = 12..21, z = 52..60`)
      g.box(s < 0 ? 8 : 60, 12, 52, s < 0 ? 13 : 64, 13, 60, antiqueBrass, MAT_METAL);
      g.box(s < 0 ? 12 : 59, 13, 55, s < 0 ? 14 : 61, 22, 57, wroughtIron, MAT_METAL);

      // Draped crimson-and-ivory silk window swags (`drape`) welded 6-connected to upper window cornice!
      drape(
        g,
        34,
        10,
        (iu, iv) => [
          s < 0 ? 13 : 59,
          clampIdx(66 - iv + Math.round(Math.sin((iu / 34) * Math.PI * 2) * 2), 52, 68),
          39 + iu,
        ],
        (ux, uy, uz) => (uy <= 59 ? gildedGold(ux, uy, uz) : crimsonVelvet(ux, uy, uz)),
        MAT_SOLID
      );
      weldLatestDrape(g, 34, 10, [s < 0 ? 1 : -1, 0, 0], royalNavy, MAT_SOLID);
    }

    // Domed Baroque Crown Roof (`y = 74..89, z = 25..87`) with gilded roof balustrade & central royal finial!
    for (let k = 0; k <= 7; k += 1) {
      g.box(12 + k * 2, 74 + k, 26 + k * 2, 60 - k * 2, 75 + k, 86 - k * 2, k % 3 === 0 ? gildedGold : royalNavy);
    }
    for (const [fx, fz] of [
      [13, 27],
      [59, 27],
      [13, 85],
      [59, 85],
    ]) {
      lathe(g, fx, fz, [[75, 2.2], [80, 1.2], [84, 2.0], [86, 0.8]], gildedGold, MAT_METAL);
    }
    lathe(g, x, 56, [[81, 4.5], [85, 2.8], [89, 4.0], [91, 1.2]], gildedGold, MAT_METAL);

    // Elevated Front Coachman Box Seat (`z = 87..105, y = 24..54`), twin crystal coach lanterns & forward draft poles!
    g.box(16, 24, 86, 56, 40, 100, darkWalnut);
    g.box(15, 40, 86, 57, 44, 98, crimsonVelvet);
    g.box(16, 44, 86, 56, 52, 89, gildedGold, MAT_METAL);
    g.box(16, 24, 100, 56, 29, 107, darkWalnut);
    stampCoachLantern(g, 9, 54, 85, gildedGold, lanternGlow);
    stampCoachLantern(g, 63, 54, 85, gildedGold, lanternGlow);

    // Twin gilded mahogany horse draft shafts (`z = 99..123, y = 16..20`)
    for (const sx of [-12, 12]) {
      strand(g, [[x + sx, 16, 98], [x + sx, 19, 123]], warmMahogany, 1.8);
    }
    g.box(x - 14, 16, 102, x + 14, 18, 105, gildedGold, MAT_METAL);
  });

  // 4 Required `wheel_*` articulated child bones (`wheel_FL`, `wheel_FR`, `wheel_BL`, `wheel_BR`)!
  const wheelConfigs = [
    { name: 'wheel_BL', sx: -31, wy: 17, dz: -36, r: 17 },
    { name: 'wheel_BR', sx: 31, wy: 17, dz: -36, r: 17 },
    { name: 'wheel_FL', sx: -31, wy: 15, dz: 34, r: 15 },
    { name: 'wheel_FR', sx: 31, wy: 15, dz: 34, r: 15 },
  ];
  for (const wc of wheelConfigs) {
    const dim = wc.r * 2 + 3;
    const mid = wc.r + 1;
    bone(wc.name, 'root', [wc.sx, wc.wy, wc.dz], [9, dim, dim], [4, mid, mid], (g, wx, wy, wz) => {
      for (let i = 0; i < 12; i += 1) {
        const a = (i * Math.PI) / 6;
        strand(
          g,
          [
            [wx, wy, wz],
            [wx, Math.round(wy + (wc.r - 2) * Math.sin(a)), Math.round(wz + (wc.r - 2) * Math.cos(a))],
          ],
          crimsonVelvet,
          1.0
        );
      }
      for (let v = -wc.r; v <= wc.r; v += 1) {
        for (let w = -wc.r; w <= wc.r; w += 1) {
          const d = Math.hypot(v, w);
          if (d >= wc.r - 2.4 && d <= wc.r + 0.45) {
            const col = d >= wc.r - 0.9 ? wroughtIron : gildedGold;
            g.box(2, wy + v, wz + w, 6, wy + v, wz + w, col, MAT_SOLID);
          }
        }
      }
      g.ellipsoid(wx, wy, wz, 4.2, 3.8, 3.8, gildedGold, MAT_SOLID);
    });
  }

  return complete();
}

/* ============================================================================
 * 2-8. SEVEN LAND STAGECOACHES, ORE CARTS, OUTING CARTS, CAISSONS & CARAVANS
 * ========================================================================== */

/**
 * 2. c11_veh_double_row_stagecoach (驿路客运车, vs = 0.028m)
 * Twin-row overland passenger stagecoach with 4 spoked oak-and-iron wheels, rolled leather window curtains
 * (`drape`), high coachman box, rear boot trunk, rooftop iron luggage rail with strapped trunks, and draft shafts.
 */
function buildDoubleRowStagecoachV3(id, ctx) {
  const g = grid(70, 88, 122, 0.028);
  const oiledOak = timberGrain(0x7c4b2b);
  const darkOak = timberGrain(0x4a2c19);
  const redLacquer = paint('silk', 0x8f2924);
  const tanLeather = paint('fur', 0xa67446);
  const canvasRoll = paint('thatch', 0xd6c094);
  const seatPlush = paint('silk', 0x2f5e4e);
  const wroughtIron = forgedMetal(0x262a34);
  const brassTrim = forgedMetal(0xc9963b);
  const warmGlass = paint('glaze', 0xfde68a);

  const cx = 35;

  // Four spoked stagecoach wheels grounded at y = 0 (rear r = 16 at z = 25, front r = 14 at z = 92)
  stampSpokedWheelX(g, 3, 7, 16, 25, 16, 12, wroughtIron, oiledOak, redLacquer, brassTrim);
  stampSpokedWheelX(g, 62, 66, 16, 25, 16, 12, wroughtIron, oiledOak, redLacquer, brassTrim);
  stampSpokedWheelX(g, 3, 7, 14, 92, 14, 10, wroughtIron, oiledOak, redLacquer, brassTrim);
  stampSpokedWheelX(g, 62, 66, 14, 92, 14, 10, wroughtIron, oiledOak, redLacquer, brassTrim);

  // Forged iron axles, thoroughbrace leather suspension straps & longitudinal oak chassis
  g.box(5, 15, 23, 64, 18, 27, wroughtIron, MAT_METAL);
  g.box(5, 13, 90, 64, 16, 94, wroughtIron, MAT_METAL);
  for (const bx of [16, 51]) {
    g.box(bx, 16, 12, bx + 3, 21, 104, darkOak);
  }

  // Rear triangular leather luggage boot (`z = 6..21, y = 21..38`) with strapped mail trunks
  g.box(14, 21, 6, 55, 24, 22, darkOak);
  g.box(16, 24, 8, 53, 37, 21, tanLeather);
  g.box(15, 30, 7, 54, 32, 21, wroughtIron, MAT_METAL);

  // Twin-row passenger coach body (`z = 22..86, y = 21..68`) with curved rocker panels
  for (let y = 21; y <= 68; y += 1) {
    const swell = Math.round(Math.sin(((y - 21) / 47) * Math.PI) * 2);
    const col = y <= 36 ? redLacquer : y === 37 || y >= 66 ? darkOak : oiledOak;
    g.box(12 - swell, y, 22, 57 + swell, y, 86, col);
  }
  g.clearBox(15, 25, 25, 54, 64, 83);
  // Two rows of passenger benches inside
  for (const sz of [27, 52, 72]) {
    g.box(15, 25, sz, 54, 33, sz + 9, seatPlush);
  }

  // Twin side window bays (`z = 28..49` & `z = 59..80`) + rolled tanned-leather storm curtains (`drape`)!
  for (const s of [-1, 1]) {
    const xClear0 = s < 0 ? 9 : 53;
    const xClear1 = s < 0 ? 16 : 60;
    const gx = s < 0 ? 13 : 56;
    for (const [wz0, wz1] of [
      [28, 48],
      [60, 80],
    ]) {
      g.clearBox(xClear0, 42, wz0, xClear1, 61, wz1);
      g.box(gx, 42, wz0, gx, 56, wz1, warmGlass, MAT_GLOW);
      g.box(gx - 1, 42, Math.floor((wz0 + wz1) / 2), gx + 1, 61, Math.floor((wz0 + wz1) / 2) + 1, darkOak);
      // Rolled leather rain curtain hanging over upper third of each window (`drape`)
      drape(
        g,
        wz1 - wz0,
        7,
        (iu, iv) => [
          s < 0 ? 11 : 58,
          62 - iv,
          wz0 + iu,
        ],
        tanLeather,
        MAT_SOLID
      );
      weldLatestDrape(g, wz1 - wz0, 7, [s < 0 ? 2 : -2, 0, 0], darkOak, MAT_SOLID);
    }
    // Side iron boarding step
    g.box(s < 0 ? 8 : 58, 12, 51, s < 0 ? 12 : 61, 21, 57, wroughtIron, MAT_METAL);
  }

  // Cambered roof deck (`y = 68..72`), wrought-iron roof luggage rail & strapped baggage (`y = 72..85`)
  g.box(11, 68, 21, 58, 71, 87, darkOak);
  for (const rx of [12, 57]) {
    g.box(rx, 75, 23, rx, 76, 85, wroughtIron, MAT_METAL);
    for (let rz = 23; rz <= 85; rz += 12) {
      g.box(rx, 71, rz, rx, 75, rz + 1, wroughtIron, MAT_METAL);
    }
  }
  g.box(12, 75, 23, 57, 76, 24, wroughtIron, MAT_METAL);
  g.box(12, 75, 84, 57, 76, 85, wroughtIron, MAT_METAL);
  // Rooftop trunks & canvas bedrolls
  g.box(17, 72, 30, 36, 81, 52, tanLeather);
  g.box(38, 72, 32, 52, 80, 56, oiledOak);
  g.ellipsoid(34, 76, 68, 14, 4.8, 7.5, canvasRoll);

  // Elevated front driver box (`z = 86..102, y = 22..52`), twin brass lamps & forward horse draft shafts!
  g.box(14, 21, 86, 55, 38, 98, darkOak);
  g.box(14, 38, 86, 55, 42, 96, tanLeather);
  g.box(14, 21, 98, 55, 27, 105, oiledOak);
  stampCoachLantern(g, 10, 52, 86, brassTrim, warmGlass);
  stampCoachLantern(g, 59, 52, 86, brassTrim, warmGlass);
  for (const sx of [-11, 11]) {
    strand(g, [[cx + sx, 15, 95], [cx + sx, 18, 119]], oiledOak, 1.8);
  }
  g.box(cx - 13, 15, 99, cx + 13, 17, 101, wroughtIron, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 3. c11_veh_dwarven_armored_orecart (铁甲运矿车, vs = 0.024m, span >= 42x36x64, max > 1.9m!)
 * Heavy dwarven riveted black-iron & bronze-banded trapezoidal mine ore car on flanged forged-steel
 * rail wheelsets & iron track-tie skids, rear geared brake wheel platform, carbide cage lantern,
 * and brimming load of raw copper-quartz rock & glowing veinsilver crystal clusters.
 */
function buildDwarvenArmoredOrecartV3(id, ctx) {
  const g = grid(62, 68, 96, 0.024);
  const blackIron = forgedMetal(0x282c36);
  const armorSteel = forgedMetal(0x4d5666);
  const bronzeBand = forgedMetal(0xb87638);
  const brassRivet = forgedMetal(0xdea846);
  const heavyOak = timberGrain(0x573924);
  const slateOre = paint('ashlar', 0x5c6370);
  const copperOre = paint('ashlar', 0xb85d34);
  const goldPyrite = forgedMetal(0xeab308);
  const crystalCyan = paint('glaze', 0x38f2e6);
  const crystalViolet = paint('glaze', 0xc084fc);

  const cx = 31;

  // Heavy oak & iron mine-rail track bed (`y = 0..5, z = 4..91`) + 4 flanged forged-steel rail wheels (`y = 4..20`)!
  for (let tz = 8; tz <= 88; tz += 10) {
    g.box(8, 0, tz, 53, 3, tz + 4, heavyOak);
  }
  for (const rx of [13, 46]) {
    g.box(rx, 3, 4, rx + 3, 6, 91, armorSteel, MAT_METAL);
  }
  for (const wz of [24, 68]) {
    for (const [wx0, wx1, flX] of [
      [12, 16, 17],
      [45, 49, 44],
    ]) {
      stampSpokedWheelX(g, wx0, wx1, 13, wz, 8, 8, armorSteel, blackIron, bronzeBand, brassRivet);
      // Inner steel rail flange
      g.ellipsoid(flX, 13, wz, 0.8, 9.2, 9.2, brassRivet, MAT_METAL);
    }
    g.box(12, 12, wz - 2, 49, 15, wz + 2, blackIron, MAT_METAL);
  }

  // Heavy chassis frame (`y = 15..20, z = 8..88`), front/rear spring coupling buffers & brakeman platform (`z = 8..18`)
  g.box(14, 15, 10, 47, 20, 85, blackIron, MAT_METAL);
  for (const bz of [5, 89]) {
    g.box(cx - 8, 16, bz, cx + 8, 19, bz + 4, bronzeBand, MAT_METAL);
    g.ellipsoid(cx - 5, 17, bz, 2.5, 2.5, 1.5, armorSteel, MAT_METAL);
    g.ellipsoid(cx + 5, 17, bz, 2.5, 2.5, 1.5, armorSteel, MAT_METAL);
  }

  // Geared vertical hand-brake column & spoked bronze brake wheel on rear platform (`z = 12, y = 20..48`)
  g.box(cx - 1, 20, 11, cx + 1, 44, 13, blackIron, MAT_METAL);
  g.ellipsoid(cx, 45, 11, 6.0, 6.0, 1.4, bronzeBand, MAT_METAL);

  // Flared trapezoidal riveted steel & bronze armored ore hopper (`y = 20..50, z = 17..82`)
  for (let y = 20; y <= 50; y += 1) {
    const t = (y - 20) / 30;
    const flareX = Math.round(t * 9);
    const flareZ = Math.round(t * 6);
    const x0 = 15 - flareX;
    const x1 = 46 + flareX;
    const z0 = 18 - Math.floor(flareZ * 0.4);
    const z1 = 80 + flareZ;
    const isRim = y >= 48 || y === 34;
    g.box(x0, y, z0, x1, y, z1, isRim ? bronzeBand : armorSteel, MAT_METAL);
    // Exterior vertical T-rib stiffeners & brass rivet studs
    if (y % 5 === 0) {
      for (const rz of [28, 44, 60, 74]) {
        g.box(x0 - 1, y - 2, rz, x0, y + 1, rz + 2, blackIron, MAT_METAL);
        g.box(x1, y - 2, rz, x1 + 1, y + 1, rz + 2, blackIron, MAT_METAL);
        g.set(x0 - 1, y, rz + 1, brassRivet(x0 - 1, y, rz + 1), MAT_METAL);
        g.set(x1 + 1, y, rz + 1, brassRivet(x1 + 1, y, rz + 1), MAT_METAL);
      }
    }
  }

  // Brimming ore bed (`y = 44..64`) packed with crushed basalt, copper-vein boulders, gold pyrite & glowing crystals!
  g.box(9, 42, 19, 52, 49, 82, slateOre);
  for (const [ox, oy, oz, rx, ry, rz, oCol] of [
    [22, 51, 34, 8, 5, 8, slateOre],
    [39, 52, 42, 9, 6, 9, copperOre],
    [26, 52, 58, 9, 5, 10, copperOre],
    [40, 51, 68, 8, 5, 8, slateOre],
    [31, 55, 49, 6, 5, 6, goldPyrite],
  ]) {
    g.ellipsoid(ox, oy, oz, rx, ry, rz, oCol);
  }
  // Jutting veinsilver & amethyst crystal spires (`MAT_GLOW`, rising to y = 65)
  strand(g, [[28, 50, 38], [24, 63, 35]], crystalCyan, 2.4, MAT_GLOW);
  strand(g, [[33, 51, 52], [37, 65, 55]], crystalCyan, 2.6, MAT_GLOW);
  strand(g, [[38, 50, 64], [43, 61, 67]], crystalViolet, 2.2, MAT_GLOW);

  // Front armored miner's carbide beacon lantern (`z = 87, y = 38..47`)
  stampCoachLantern(g, cx, 39, 87, bronzeBand, crystalCyan);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c11_veh_birch_carved_outing_cart (白桦游春车, vs = 0.025m)
 * Graceful white-birch carved spring excursion phaeton with 4 slender 12-spoke cream-birch wheels,
 * openwork lattice railings, sage & blossom-pink silk seats, picnic hamper, and scalloped celadon
 * silk sun-canopy with hanging valances (`drape`).
 */
function buildBirchCarvedOutingCartV3(id, ctx) {
  const g = grid(66, 84, 108, 0.025);
  const silverBirch = timberGrain(0xe6dcc8);
  const warmBirch = timberGrain(0xc7b18e);
  const walnutTrim = timberGrain(0x6e492d);
  const celadonCanopy = paint('silk', 0x3ba389);
  const peachSilk = paint('silk', 0xf4978e);
  const creamTassel = paint('silk', 0xfef3c7);
  const wickerBasket = paint('thatch', 0xb88b4a);
  const brassHub = forgedMetal(0xd6a346);
  const ironRim = forgedMetal(0x3a404d);
  const blossomGlow = paint('glaze', 0xfbcfe8);

  const cx = 33;

  // Four slender 12-spoke birch-and-brass wheels grounded at y = 0 (`z = 22` & `z = 78`, `r = 14`)
  for (const wz of [22, 78]) {
    stampSpokedWheelX(g, 3, 6, 14, wz, 14, 12, ironRim, silverBirch, warmBirch, brassHub);
    stampSpokedWheelX(g, 59, 62, 14, wz, 14, 12, ironRim, silverBirch, warmBirch, brassHub);
    g.box(5, 13, wz - 1, 60, 15, wz + 1, ironRim, MAT_METAL);
  }
  for (const bx of [15, 48]) {
    g.box(bx, 15, 12, bx + 3, 19, 90, warmBirch);
  }

  // Carved silver-birch phaeton floor deck (`y = 19..22, z = 12..86`) & openwork floral lattice railings (`y = 23..37`)
  g.box(11, 19, 12, 54, 22, 86, warmBirch);
  g.box(12, 22, 13, 53, 22, 85, silverBirch);
  for (const sx of [11, 53]) {
    g.box(sx, 23, 14, sx + 1, 25, 82, silverBirch);
    g.box(sx, 35, 14, sx + 1, 37, 82, walnutTrim);
    for (let lz = 16; lz <= 80; lz += 6) {
      g.box(sx, 25, lz, sx + 1, 35, lz + 1, silverBirch);
      if (lz + 3 <= 80) {
        g.box(sx, 29, lz + 2, sx + 1, 31, lz + 4, peachSilk);
      }
    }
  }
  g.box(11, 23, 12, 54, 38, 15, silverBirch);

  // Tufted blossom-pink & celadon cushioned excursion benches + woven wicker picnic hamper (`z = 44..54`)
  for (const bz of [17, 62]) {
    g.box(13, 23, bz, 52, 30, bz + 12, celadonCanopy);
    g.box(14, 30, bz + 1, 51, 32, bz + 11, peachSilk);
  }
  g.box(24, 23, 43, 41, 32, 54, wickerBasket);
  g.box(23, 32, 42, 42, 34, 55, silverBirch);

  // Four turned silver-birch canopy posts (`y = 37..68`) supporting a curved celadon-and-peach silk sun baldachin!
  for (const px of [12, 53]) {
    for (const pz of [16, 80]) {
      g.box(px, 37, pz, px + 1, 68, pz + 1, silverBirch);
      g.ellipsoid(px, 52, pz, 1.8, 2.2, 1.8, brassHub, MAT_METAL);
    }
  }
  // Domed spring canopy roof (`y = 68..80, z = 12..84`) + scalloped silk side valances (`drape`)!
  for (let z = 12; z <= 84; z += 1) {
    for (let x = 9; x <= 56; x += 1) {
      const arch = Math.round((1 - Math.pow((x - cx) / 25, 2)) * 9);
      const col = ((x + z) >> 3) & 1 ? celadonCanopy : peachSilk;
      g.box(x, 68 + arch, z, x, 70 + arch, z, col);
    }
  }
  for (const s of [-1, 1]) {
    const vx = s < 0 ? 9 : 56;
    drape(
      g,
      70,
      8,
      (iu, iv) => [
        vx,
        clampIdx(69 - iv + Math.round(Math.sin((iu / 70) * Math.PI * 5) * 1.5), 58, 70),
        13 + iu,
      ],
      (ux, uy, uz) => (uy <= 63 ? creamTassel(ux, uy, uz) : peachSilk(ux, uy, uz)),
      MAT_SOLID
    );
    weldLatestDrape(g, 70, 8, [s < 0 ? 2 : -2, 1, 0], silverBirch, MAT_SOLID);
  }

  // Hanging blossom lantern & curved silver-birch pony shafts (`z = 84..105`)
  stampCoachLantern(g, 10, 56, 81, brassHub, blossomGlow);
  for (const sx of [-10, 10]) {
    strand(g, [[cx + sx, 16, 82], [cx + sx, 19, 105]], silverBirch, 1.6);
  }
  g.box(cx - 11, 16, 86, cx + 11, 18, 88, brassHub, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 5. c11_veh_ironthorn_heavy_caisson (重装补给车, vs = 0.028m)
 * Ironthorn northern garrison heavy artillery & supply caisson with 4 wide iron-tired snow wheels,
 * twin ironbound ammunition & ration chests, angled rear 5th spare wheel mount, tarpaulin cover (`drape`),
 * side pioneer tools, and heavy iron-shod twin limber draft poles.
 */
function buildIronthornHeavyCaissonV3(id, ctx) {
  const g = grid(70, 74, 118, 0.028);
  const smokedLarch = timberGrain(0x543824);
  const agedPine = timberGrain(0x825b3c);
  const blackIron = forgedMetal(0x232730);
  const frostSteel = forgedMetal(0x8a9bb0);
  const brassLock = forgedMetal(0xc8953d);
  const oliveTarpaulin = paint('thatch', 0x4d5d44);
  const crimsonCrest = paint('silk', 0x8f2222);
  const wolfPeltRoll = paint('fur', 0xd8e0ea);
  const emberGlow = paint('glaze', 0xff7824);

  const cx = 35;

  // Four wide winter snow-wheels grounded at y = 0 (`z = 26` & `z = 86`, `r = 15`, 5-cell wide iron tires!)
  for (const wz of [26, 86]) {
    stampSpokedWheelX(g, 3, 7, 15, wz, 15, 10, blackIron, smokedLarch, agedPine, frostSteel);
    stampSpokedWheelX(g, 62, 66, 15, wz, 15, 10, blackIron, smokedLarch, agedPine, frostSteel);
    g.box(5, 14, wz - 2, 64, 17, wz + 2, blackIron, MAT_METAL);
  }
  for (const bx of [15, 51]) {
    g.box(bx, 17, 12, bx + 4, 22, 98, smokedLarch);
  }
  g.box(11, 22, 14, 58, 25, 94, agedPine);

  // Rear angled 5th Spare Wheel mounted on forged iron A-bracket (`z = 5..15, y = 18..48`)!
  g.box(cx - 4, 18, 9, cx + 4, 35, 15, blackIron, MAT_METAL);
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI) / 5;
    strand(
      g,
      [
        [cx, 34, 8],
        [Math.round(cx + 12 * Math.cos(a)), Math.round(34 + 12 * Math.sin(a)), 6],
      ],
      agedPine,
      1.0
    );
  }
  for (let dx = -14; dx <= 14; dx += 1) {
    for (let dy = -14; dy <= 14; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= 11.8 && d <= 14.4) {
        g.box(cx + dx, 34 + dy, 5, cx + dx, 34 + dy, 8, d >= 13.2 ? blackIron : smokedLarch, d >= 13.2 ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  g.ellipsoid(cx, 34, 7, 3.5, 3.5, 2.5, frostSteel, MAT_METAL);

  // Twin armored iron-strapped ammunition & ration caisson chests (`z = 18..50` & `z = 54..80, y = 26..52`)
  for (const [cz0, cz1] of [
    [18, 50],
    [54, 79],
  ]) {
    g.box(13, 26, cz0, 56, 48, cz1, smokedLarch);
    for (const sx of [13, 27, 42, 55]) {
      g.box(sx, 26, cz0 - 1, sx + 1, 49, cz1 + 1, blackIron, MAT_METAL);
    }
    // Pitched rain-shedding iron armor lid (`y = 48..53`) + crimson Ironthorn shield stencil & brass padlocks
    for (let k = 0; k <= 4; k += 1) {
      g.box(12 + k * 2, 48 + k, cz0 - 1, 57 - k * 2, 49 + k, cz1 + 1, blackIron, MAT_METAL);
    }
    g.box(12, 34, cz0 + 6, 12, 42, cz1 - 6, crimsonCrest);
    g.box(57, 36, Math.floor((cz0 + cz1) / 2) - 1, 58, 40, Math.floor((cz0 + cz1) / 2) + 1, brassLock, MAT_METAL);
  }

  // Heavy weatherproof olive tarpaulin lashed across upper supply crates & rolled wolf-pelt (`drape`, y = 38..66)
  g.box(17, 53, 22, 52, 64, 47, oliveTarpaulin);
  g.ellipsoid(cx, 66, 35, 14, 4.5, 6.5, wolfPeltRoll);
  drape(
    g,
    24,
    18,
    (iu, iv) => [
      clampIdx(56 + Math.round(Math.sin((iv / 18) * Math.PI) * 1.4), 52, 60),
      56 - iv,
      23 + iu,
    ],
    oliveTarpaulin,
    MAT_SOLID
  );
  weldLatestDrape(g, 24, 18, [-2, 0, 0], smokedLarch, MAT_SOLID);

  // Limber driver seat (`z = 81..94`), garrison beacon lantern & heavy iron-shod twin draft poles (`z = 94..115`)
  g.box(15, 26, 81, 54, 40, 92, smokedLarch);
  g.box(15, 40, 81, 54, 43, 90, crimsonCrest);
  stampCoachLantern(g, 10, 46, 84, blackIron, emberGlow);
  for (const sx of [-10, 10]) {
    strand(g, [[cx + sx, 17, 92], [cx + sx, 19, 115]], smokedLarch, 2.0);
    g.box(cx + sx - 1, 18, 112, cx + sx + 1, 20, 115, frostSteel, MAT_METAL);
  }
  g.box(cx - 13, 17, 96, cx + 13, 19, 99, blackIron, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 6. c11_veh_roving_potion_vending_cart (药剂售货车, vs = 0.026m)
 * Roving alchemist potion vending wagon with 4 spoked walnut-and-brass wheels, open starboard (`+X`)
 * fold-out counter & striped awning (`drape`), glowing multi-color glass potion bottle shelves,
 * rooftop copper alembic distillation coil, and forward draft handles.
 */
function buildRovingPotionVendingCartV3(id, ctx) {
  const g = grid(76, 88, 108, 0.026);
  const darkWalnut = timberGrain(0x4a2e1b);
  const warmCherry = timberGrain(0x874d2c);
  const plumCabinet = paint('silk', 0x4c245e);
  const awningGold = paint('silk', 0xe5a93b);
  const awningViolet = paint('silk', 0x7e22ce);
  const herbBundle = paint('thatch', 0x408a58);
  const copperPipe = forgedMetal(0xc87538);
  const wroughtIron = forgedMetal(0x282c36);
  const rubyPotion = paint('glaze', 0xf43f5e);
  const emeraldPotion = paint('glaze', 0x34d399);
  const cyanPotion = paint('glaze', 0x38bdf8);

  const cx = 35;

  // Four spoked wheels grounded at y = 0 (`z = 22` & `z = 78`, `r = 13`)
  for (const wz of [22, 78]) {
    stampSpokedWheelX(g, 3, 6, 13, wz, 13, 10, wroughtIron, darkWalnut, warmCherry, copperPipe);
    stampSpokedWheelX(g, 61, 64, 13, wz, 13, 10, wroughtIron, darkWalnut, warmCherry, copperPipe);
    g.box(5, 12, wz - 1, 62, 14, wz + 1, wroughtIron, MAT_METAL);
  }
  for (const bx of [14, 49]) {
    g.box(bx, 14, 12, bx + 3, 19, 90, darkWalnut);
  }
  g.box(11, 19, 12, 58, 22, 88, warmCherry);

  // Tall apothecary showcase cabinet (`x = 12..56, y = 23..68, z = 14..80`)
  g.box(12, 23, 14, 56, 68, 80, plumCabinet);
  g.box(12, 23, 14, 56, 36, 80, darkWalnut);
  // Carve open starboard (`+X`) vending showcase alcove (`x = 34..56, y = 37..64, z = 20..74`)!
  g.clearBox(34, 37, 20, 57, 64, 74);
  // Fold-out starboard oak serving counter (`x = 54..66, y = 35..37, z = 20..74`) + diagonal support struts
  g.box(54, 35, 20, 66, 37, 74, warmCherry);
  strand(g, [[55, 25, 24], [64, 35, 24]], darkWalnut, 1.5);
  strand(g, [[55, 25, 70], [64, 35, 70]], darkWalnut, 1.5);

  // Tiered interior & counter potion shelves stocked with glowing ruby, emerald & cyan elixir flasks!
  g.box(35, 49, 21, 50, 50, 73, darkWalnut);
  const potionColors = [rubyPotion, emeraldPotion, cyanPotion];
  for (let row = 0; row < 2; row += 1) {
    const py = row === 0 ? 38 : 51;
    const px = row === 0 ? 44 : 41;
    for (let idx = 0; idx < 6; idx += 1) {
      const pz = 25 + idx * 8;
      const pCol = potionColors[(idx + row) % 3];
      lathe(g, px, pz, [[py, 2.2], [py + 4, 2.8], [py + 7, 1.1], [py + 9, 1.5]], pCol, MAT_GLOW);
    }
  }
  // Hanging dried herb bundles on `-X` wall
  for (const hz of [28, 46, 64]) {
    g.ellipsoid(11, 52, hz, 2.0, 5.5, 3.2, herbBundle);
  }

  // Striped violet-and-gold alchemist awning sloped out over the starboard vending counter (`drape`)!
  drape(
    g,
    54,
    18,
    (iu, iv) => [
      55 + iv,
      67 - Math.floor(iv * 0.55),
      20 + iu,
    ],
    (ux, uy, uz) => (((uz >> 2) & 1) === 0 ? awningGold(ux, uy, uz) : awningViolet(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 54, 18, [-1, 0, 0], darkWalnut, MAT_SOLID);

  // Barrel-vaulted apothecary roof (`y = 68..76`) crowned by a gleaming copper alembic still & spiral coil (`y = 74..86`)!
  for (let z = 13; z <= 81; z += 1) {
    for (let x = 11; x <= 57; x += 1) {
      const arch = Math.round((1 - Math.pow((x - 34) / 24, 2)) * 6);
      g.box(x, 68, z, x, 69 + arch, z, darkWalnut);
    }
  }
  lathe(g, 34, 42, [[74, 6.5], [79, 7.2], [83, 3.2], [86, 1.8]], copperPipe, MAT_METAL);
  strand(g, [[34, 85, 42], [34, 82, 56], [34, 75, 62]], copperPipe, 1.4, MAT_METAL);
  lathe(g, 34, 63, [[74, 4.0], [79, 4.2]], cyanPotion, MAT_GLOW);

  // Front driver perch & draft shafts (`z = 80..105`)
  g.box(16, 23, 80, 52, 36, 89, darkWalnut);
  stampCoachLantern(g, 60, 56, 78, copperPipe, awningGold);
  for (const sx of [-10, 10]) {
    strand(g, [[cx + sx, 15, 84], [cx + sx, 18, 105]], warmCherry, 1.7);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 7. c11_veh_painted_troupe_caravan (彩绘巡演篷车, vs = 0.028m)
 * Outward-flared barrel-roofed traveling theater troupe vardo caravan painted in emerald, vermilion &
 * ochre folk panels, octagonal stained-glass rose windows, rear boarding ladder grounded at y = 0,
 * rooftop chimney & clerestory skylight, front stage porch with velvet curtains (`drape`), and draft shafts.
 */
function buildPaintedTroupeCaravanV3(id, ctx) {
  const g = grid(72, 90, 120, 0.028);
  const troupeTeal = paint('silk', 0x1b7a6e);
  const troupeVermilion = paint('silk', 0xc8372d);
  const troupeGold = paint('silk', 0xe5a93b);
  const creamScroll = paint('silk', 0xf6ebd4);
  const carvedWalnut = timberGrain(0x52321d);
  const warmOak = timberGrain(0x8c5936);
  const wroughtIron = forgedMetal(0x272b35);
  const brassTrim = forgedMetal(0xd6a13e);
  const roseGlass = paint('glaze', 0xf472b6);
  const amberGlass = paint('glaze', 0xfbbf24);

  const cx = 36;

  // Four painted crimson-and-gold 12-spoke wheels grounded at y = 0 (rear `r = 16` at `z = 27`, front `r = 13` at `z = 88`)
  stampSpokedWheelX(g, 3, 7, 16, 27, 16, 12, wroughtIron, troupeVermilion, troupeGold, brassTrim);
  stampSpokedWheelX(g, 64, 68, 16, 27, 16, 12, wroughtIron, troupeVermilion, troupeGold, brassTrim);
  stampSpokedWheelX(g, 3, 7, 13, 88, 13, 10, wroughtIron, troupeVermilion, troupeGold, brassTrim);
  stampSpokedWheelX(g, 64, 68, 13, 88, 13, 10, wroughtIron, troupeVermilion, troupeGold, brassTrim);

  g.box(5, 15, 25, 66, 18, 29, wroughtIron, MAT_METAL);
  g.box(5, 12, 86, 66, 15, 90, wroughtIron, MAT_METAL);
  for (const bx of [16, 52]) {
    g.box(bx, 15, 14, bx + 4, 22, 100, carvedWalnut);
  }
  g.box(12, 22, 12, 59, 25, 98, warmOak);

  // Rear 4-step wooden boarding ladder grounded at y = 0 (`z = 3..13, x = 28..43`)
  strand(g, [[28, 0, 3], [28, 23, 13]], carvedWalnut, 1.5);
  strand(g, [[43, 0, 3], [43, 23, 13]], carvedWalnut, 1.5);
  for (let step = 0; step < 4; step += 1) {
    const sy = 4 + step * 5;
    const sz = 5 + step * 2;
    g.box(28, sy, sz, 43, sy + 1, sz + 2, warmOak);
  }

  // Outward-flared vardo caravan timber walls (`z = 14..84, y = 25..66`) with folk-painted panel bands!
  for (let y = 25; y <= 66; y += 1) {
    const flare = Math.round(((y - 25) / 41) * 5);
    const x0 = 14 - flare;
    const x1 = 57 + flare;
    const pCol =
      y <= 32
        ? troupeVermilion
        : y === 33 || y === 52 || y >= 65
          ? troupeGold
          : ((y >> 3) & 1) === 0
            ? troupeTeal
            : creamScroll;
    g.box(x0, y, 14, x1, y, 84, pCol);
  }
  g.clearBox(16, 27, 17, 55, 64, 81);
  // Rear Dutch door window (`z = 14, x = 30..41, y = 42..58`)
  g.box(31, 43, 13, 40, 57, 14, amberGlass, MAT_GLOW);

  // Carved octagonal Stained-Glass Rose Windows on port & starboard walls (`z = 48, y = 48`)!
  for (const wx of [10, 61]) {
    for (let dy = -8; dy <= 8; dy += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > 8.2) continue;
        const wCol = d >= 6.6 ? carvedWalnut : ((dy + dz) & 2) === 0 ? roseGlass : amberGlass;
        const wMat = d >= 6.6 ? MAT_SOLID : MAT_GLOW;
        g.box(wx - 1, 48 + dy, 48 + dz, wx + 1, 48 + dy, 48 + dz, wCol, wMat);
      }
    }
  }

  // Arched barrel-rib vardo roof (`y = 66..81, z = 11..96`) + clerestory skylight & iron stove chimney!
  for (let z = 11; z <= 96; z += 1) {
    const isRib = z % 12 === 0;
    for (let x = 8; x <= 63; x += 1) {
      const u = (x - cx) / 28;
      if (Math.abs(u) > 1) continue;
      const arch = Math.round((1 - u * u) * 12);
      const rCol = isRib ? carvedWalnut : Math.abs(u) < 0.35 && z >= 34 && z <= 64 ? troupeGold : troupeVermilion;
      g.box(x, 66 + arch, z, x, 68 + arch, z, rCol);
    }
  }
  // Raised clerestory skylight (`z = 36..62, y = 78..84`) & iron woodstove chimney stack (`x = 22, z = 26, y = 74..88`)
  g.box(27, 78, 36, 44, 83, 62, carvedWalnut);
  g.box(26, 80, 38, 45, 82, 60, amberGlass, MAT_GLOW);
  lathe(g, 22, 26, [[74, 2.5], [85, 2.2], [87, 3.6], [88, 1.5]], wroughtIron, MAT_METAL);

  // Front covered porch stage-balcony (`z = 84..98`) with draped crimson theater curtains (`drape`) & twin brass lanterns!
  for (const s of [-1, 1]) {
    const px = s < 0 ? 11 : 60;
    g.box(px, 25, 94, px + 1, 67, 96, carvedWalnut);
    drape(
      g,
      10,
      36,
      (iu, iv) => [
        clampIdx(px - s * Math.round(iu * (1 - iv / 48)), 9, 62),
        66 - iv,
        94,
      ],
      (ux, uy, uz) => (uy === 46 ? troupeGold(ux, uy, uz) : troupeVermilion(ux, uy, uz)),
      MAT_SOLID
    );
    weldLatestDrape(g, 10, 36, [0, 0, -1], carvedWalnut, MAT_SOLID);
  }
  stampCoachLantern(g, 9, 54, 95, brassTrim, amberGlass);
  stampCoachLantern(g, 62, 54, 95, brassTrim, amberGlass);
  for (const sx of [-11, 11]) {
    strand(g, [[cx + sx, 14, 92], [cx + sx, 18, 117]], warmOak, 1.8);
  }
  g.box(cx - 13, 14, 97, cx + 13, 16, 99, wroughtIron, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c11_veh_single_axle_mail_gig (轻便邮递车, vs = 0.024m, span >= 42x36x64, max > 2.2m!)
 * Single-axle two-wheeled fast royal courier gig with tall 14-spoke hickory wheels (`r = 21`) grounded
 * at y = 0, forward iron rest-prop, folding oiled-canvas storm hood (`drape`), side brass post-horn,
 * waxed-leather mailbags, and rear brass-bound dispatch strongbox.
 */
function buildSingleAxleMailGigV3(id, ctx) {
  const g = grid(62, 76, 102, 0.024);
  const hickoryWood = timberGrain(0x8c5832);
  const darkAsh = timberGrain(0x4d2f1b);
  const postRoyalBlue = paint('silk', 0x1e3a6e);
  const postCrimson = paint('silk', 0xa82424);
  const oiledCanvas = paint('thatch', 0xd6be8e);
  const mailLeather = paint('fur', 0x734828);
  const wroughtIron = forgedMetal(0x262a34);
  const postBrass = forgedMetal(0xdea83e);
  const lanternAmber = paint('glaze', 0xffc642);

  const cx = 31;
  const axleZ = 42;

  // Single-axle pair of tall 14-spoke fast courier wheels (`r = 21` -> 1.008m tall!) grounded at y = 0
  stampSpokedWheelX(g, 3, 6, 21, axleZ, 21, 14, wroughtIron, hickoryWood, postCrimson, postBrass);
  stampSpokedWheelX(g, 55, 58, 21, axleZ, 21, 14, wroughtIron, hickoryWood, postCrimson, postBrass);
  g.box(5, 20, axleZ - 2, 56, 23, axleZ + 2, wroughtIron, MAT_METAL);

  // Leaf-sprung gig platform (`y = 23..27, z = 10..68`) + forward folding iron parking prop-stand grounded at y = 0 (`z = 72`)!
  for (const bx of [15, 44]) {
    g.box(bx, 22, 10, bx + 3, 26, 72, darkAsh);
  }
  g.box(12, 26, 12, 49, 29, 68, hickoryWood);
  strand(g, [[cx - 5, 23, 70], [cx, 1, 74]], wroughtIron, 1.5, MAT_METAL);
  strand(g, [[cx + 5, 23, 70], [cx, 1, 74]], wroughtIron, 1.5, MAT_METAL);
  g.box(cx - 4, 0, 72, cx + 4, 2, 76, wroughtIron, MAT_METAL);

  // Rear waterproof royal-blue & brass-strapped dispatch mail strongbox (`z = 12..36, y = 30..48`) + mail sacks
  g.box(14, 30, 12, 47, 46, 36, postRoyalBlue);
  g.box(13, 45, 11, 48, 48, 37, darkAsh);
  for (const sx of [16, 31, 45]) {
    g.box(sx - 1, 30, 11, sx + 1, 48, 37, postBrass, MAT_METAL);
  }
  // Twin bulging waxed-leather saddle mailbags strapped atop strongbox
  g.ellipsoid(23, 51, 24, 6.5, 3.8, 8.0, mailLeather);
  g.ellipsoid(39, 51, 24, 6.5, 3.8, 8.0, mailLeather);

  // Courier driver bench (`z = 38..56, y = 30..44`), splash dashboard (`z = 62..68`) & folding canvas storm hood (`drape`)!
  g.box(13, 30, 38, 48, 39, 56, postCrimson);
  g.box(13, 30, 63, 48, 46, 67, darkAsh);
  // Folding oiled-canvas accordion calash hood arching over courier bench (`y = 40..72, z = 34..58`)
  drape(
    g,
    34,
    24,
    (iu, iv) => {
      const v = iv / 24;
      const ang = v * Math.PI * 0.85;
      return [
        14 + iu,
        clampIdx(40 + Math.round(Math.sin(ang) * 31), 39, 73),
        clampIdx(46 - Math.round(Math.cos(ang) * 14), 30, 60),
      ];
    },
    (ux, uy, uz) => ((uz % 7 === 0 ? darkAsh : oiledCanvas)(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 34, 24, [0, -1, 0], postRoyalBlue, MAT_SOLID);

  // Coiled brass royal post-horn mounted on `+X` cab side (`x = 50, y = 46, z = 50`) & courier beacon lantern
  g.ellipsoid(50, 46, 50, 1.4, 4.5, 4.5, postBrass, MAT_METAL);
  g.ellipsoid(50, 46, 55, 2.2, 2.6, 2.0, postBrass, MAT_METAL);
  stampCoachLantern(g, 10, 46, 61, postBrass, lanternAmber);

  // Long curved fast-trotter horse shafts (`z = 66..99, y = 23..28`)
  for (const sx of [-11, 11]) {
    strand(g, [[cx + sx, 24, 66], [cx + sx, 27, 84], [cx + sx - Math.sign(sx) * 2, 28, 99]], hickoryWood, 1.7);
  }
  g.box(cx - 12, 24, 70, cx + 12, 26, 72, wroughtIron, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 9-10. TWO OCEANGOING SAILING VESSELS (`SeafaringVesselArchetypeBase`, `min.y < 0`)
 * ========================================================================== */

/**
 * Helper to sculpt a streamlined V-hull with submerged copper/tarred keel (`y = 0..draftY`),
 * flared wooden strakes, open waist bulwarks, planked weather deck, raised forecastle & sterncastle.
 */
function sculptSailingShipHull(g, { cx, zStern, zBow, draftY, deckY, maxHalfBeam, highSternLevels, copperFn, hullDarkFn, hullMainFn, waleGoldFn, deckFn }) {
  const len = zBow - zStern;
  for (let z = zStern; z <= zBow; z += 1) {
    const u = (z - zStern) / len; // 0 = stern, 1 = bow
    const beamProfile = u < 0.25 ? 0.68 + (u / 0.25) * 0.32 : Math.sin(Math.pow(1 - (u - 0.25) / 0.75, 0.78) * Math.PI * 0.5);
    const sheer = Math.round(Math.pow(Math.max(0, 0.32 - u) * 3.1, 2) * (highSternLevels * 5) + Math.pow(Math.max(0, u - 0.72) * 3.2, 2) * 7);
    const keelRise = u > 0.84 ? Math.round(Math.pow((u - 0.84) / 0.16, 2) * (draftY - 2)) : 0;
    const localDeckY = deckY + Math.floor(sheer * 0.45);
    const bulwarkTop = deckY + 6 + sheer;
    const halfB = Math.max(2, Math.round(2 + beamProfile * (maxHalfBeam - 2)));

    for (let y = keelRise; y <= bulwarkTop; y += 1) {
      const vt = Math.min(1, (y - keelRise) / Math.max(1, deckY - keelRise));
      const hw = y <= keelRise + 2 ? 1 : Math.max(1, Math.round(1 + Math.pow(vt, 0.65) * (halfB - 1)));
      for (let dx = -hw; dx <= hw; dx += 1) {
        const adx = Math.abs(dx);
        const isHullShell = y <= keelRise + 3 || adx >= hw - 2 || z <= zStern + 3 || z >= zBow - 4;
        const isDeckSlab = y >= localDeckY - 2 && y <= localDeckY;
        if (!isHullShell && !isDeckSlab) continue;

        let col;
        if (isDeckSlab && adx < hw - 2 && z > zStern + 3 && z < zBow - 4) {
          col = deckFn;
        } else if (y < draftY) {
          col = copperFn;
        } else if (y === draftY || y === deckY + 1 || y === bulwarkTop) {
          col = waleGoldFn;
        } else {
          col = ((y >> 2) & 1) === 0 ? hullMainFn : hullDarkFn;
        }
        g.set(cx + dx, y, z, col(cx + dx, y, z));
      }
    }
  }
  // Submerged stern rudder blade (`z = zStern - 4 .. zStern, y = 1 .. draftY + 6`)
  g.box(cx - 1, 1, Math.max(1, zStern - 4), cx + 1, draftY + 6, zStern + 1, hullDarkFn);
}

/**
 * 9. c11_veh_greysail_brigantine_clipper (灰帆双桅船, vs = 0.030m, min.y = -0.36m)
 * Fast Greyharbor brigantine clipper with copper-sheathed `-0.36m` submerged V-hull, raked bowsprit
 * & flying jib (`drape`), square-rigged foremast & fore-and-aft gaff-rigged mainmast with billowing
 * grey-slate sails (`drape`), grated cargo hatches, quarterdeck spoked helm wheel, and stern beacon.
 */
function buildGreysailBrigantineClipperV3(id, ctx) {
  const W = 68;
  const H = 132;
  const D = 164;
  const g = grid(W, H, D, CLIPPER_VS);

  const copperSheath = forgedMetal(0x8c4a2e);
  const darkHullOak = timberGrain(0x3b281c);
  const slateHull = timberGrain(0x4c5666);
  const creamWale = paint('ashlar', 0xe2dcd0);
  const teakDeck = timberGrain(0x9e7449);
  const pineMast = timberGrain(0x78502e);
  const greyCanvas = paint('silk', 0xb8c2cf);
  const slateStripe = paint('silk', 0x526075);
  const hempRigging = paint('thatch', 0x8f734c);
  const brassFitting = forgedMetal(0xd4a13e);
  const lanternGlow = paint('glaze', 0xffc845);

  const cx = 34;
  sculptSailingShipHull(g, {
    cx,
    zStern: 14,
    zBow: 132,
    draftY: 12,
    deckY: 26,
    maxHalfBeam: 20,
    highSternLevels: 1,
    copperFn: copperSheath,
    hullDarkFn: darkHullOak,
    hullMainFn: slateHull,
    waleGoldFn: creamWale,
    deckFn: teakDeck,
  });

  // Grated main-deck cargo hatch (`z = 64..84`), brass capstan, quarterdeck cabin (`z = 16..42`) & spoked helm wheel
  g.box(cx - 8, 27, 64, cx + 8, 30, 84, darkHullOak);
  g.box(cx - 6, 30, 66, cx + 6, 31, 82, teakDeck);
  lathe(g, cx, 96, [[27, 2.8], [31, 1.8], [33, 3.0]], brassFitting, MAT_METAL);
  g.box(cx - 11, 27, 18, cx + 11, 36, 40, darkHullOak);
  g.box(cx - 12, 36, 17, cx + 12, 37, 41, teakDeck);
  // Quarterdeck helm wheel (`z = 43, y = 38..45`) & stern brass lantern
  g.box(cx - 1, 37, 42, cx + 1, 42, 44, darkHullOak);
  g.ellipsoid(cx, 42, 44, 3.8, 3.8, 0.9, brassFitting, MAT_METAL);
  stampCoachLantern(g, cx, 40, 12, brassFitting, lanternGlow);

  // Long raked clipper bowsprit (`z = 124..160, y = 32..48`) + silver-winged sea-hawk figurehead & flying jib (`drape`)!
  strand(g, [[cx, 31, 122], [cx, 40, 142], [cx, 48, 160]], pineMast, 2.0);
  g.ellipsoid(cx, 34, 134, 2.6, 3.0, 4.5, brassFitting, MAT_METAL);

  // Foremast (`z = 98, y = 14..122`) & Mainmast (`z = 54, y = 14..128`) + ratline shrouds!
  strand(g, [[cx, 14, 98], [cx, 122, 96]], pineMast, 2.4);
  strand(g, [[cx, 14, 54], [cx, 128, 51]], pineMast, 2.6);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 17, 32, 96], [cx, 96, 97]], hempRigging, 1.0);
    strand(g, [[cx + s * 18, 32, 53], [cx, 102, 52]], hempRigging, 1.0);
  }
  strand(g, [[cx, 114, 96], [cx, 47, 158]], hempRigging, 1.0);
  strand(g, [[cx, 122, 51], [cx, 114, 96]], hempRigging, 1.0);

  // Foremast twin yards (`y = 54, 84, 112`) & wind-billowed grey-slate square sails (`drape`)!
  for (const [yLow, yHigh, halfW] of [
    [48, 80, 22],
    [84, 112, 17],
  ]) {
    g.box(cx - halfW, yLow, 97, cx + halfW, yLow + 1, 98, pineMast);
    g.box(cx - halfW, yHigh, 96, cx + halfW, yHigh + 1, 98, pineMast);
    drape(
      g,
      halfW * 2,
      yHigh - yLow,
      (iu, iv) => {
        const u = iu / (halfW * 2);
        const v = iv / (yHigh - yLow);
        const belly = Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 8);
        return [
          cx - halfW + iu,
          yLow + iv,
          98 + belly,
        ];
      },
      (ux, uy, uz) => (Math.abs(uy - Math.floor((yLow + yHigh) / 2)) <= 2 ? slateStripe(ux, uy, uz) : greyCanvas(ux, uy, uz)),
      MAT_SOLID
    );
    weldLatestDrape(g, halfW * 2, yHigh - yLow, [0, 0, -1], pineMast, MAT_SOLID);
  }

  // Flying jib triangular head-sail between foremast & bowsprit (`z = 99..156, y = 44..108`)
  drape(
    g,
    24,
    24,
    (iu, iv) => {
      const u = iu / 24;
      const v = iv / 24;
      const z0 = 100 + Math.round(u * 56 * (1 - v));
      const y0 = Math.round(44 + u * 4 + v * (64 - u * 4));
      return [
        cx + Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 4),
        clampIdx(y0, 38, 115),
        clampIdx(z0, 97, 159),
      ];
    },
    greyCanvas,
    MAT_SOLID
  );
  weldLatestDrape(g, 24, 24, [0, -1, 0], pineMast, MAT_SOLID);

  // Mainmast Brigantine Fore-and-Aft Boom & Gaff Sail (`z = 18..52, y = 44..106`) + Main Topsail!
  strand(g, [[cx, 44, 52], [cx, 46, 18]], pineMast, 1.6);
  strand(g, [[cx, 88, 52], [cx, 104, 22]], pineMast, 1.5);
  drape(
    g,
    30,
    34,
    (iu, iv) => {
      const u = iu / 30; // 0 = aft leech, 1 = mast luff
      const v = iv / 34;
      const zPos = Math.round(20 + u * 32);
      const yBot = 46 - Math.round(u * 2);
      const yTop = Math.round(103 - u * 15);
      return [
        cx + Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 6),
        clampIdx(yBot + v * (yTop - yBot), 42, 106),
        clampIdx(zPos, 16, 53),
      ];
    },
    (ux, uy, uz) => ((uy + uz) % 16 < 3 ? slateStripe(ux, uy, uz) : greyCanvas(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 30, 34, [-1, 0, 0], pineMast, MAT_SOLID);

  // Pennant flag streaming from mainmast peak (`y = 123..129`)
  g.box(cx, 123, 39, cx, 128, 51, slateStripe);

  return finalizeSubmergedVessel(id, g, ctx, CLIPPER_ORIGIN_Y);
}

/**
 * 10. c11_veh_oceangoing_threemast_galleon (三桅重货船, vs = 0.030m, min.y = -0.45m)
 * Grand three-mast oceangoing heavy galleon with `-0.45m` submerged oak keel, 8 broadside brass cannons,
 * gilded lion figurehead & bowsprit, towering 3-tier baroque sterncastle with admiral gallery windows &
 * triple stern lanterns, crow's-nest lookouts, and three full-rigged square/lateen masts (`drape`).
 */
function buildOceangoingThreemastGalleonV3(id, ctx) {
  const W = 76;
  const H = 144;
  const D = 172;
  const g = grid(W, H, D, GALLEON_VS);

  const tarredBottom = timberGrain(0x2a1d15);
  const darkOakHull = timberGrain(0x4f321e);
  const warmOakHull = timberGrain(0x7c4e2d);
  const gildedWale = forgedMetal(0xdea83e);
  const crimsonBulwark = paint('silk', 0x992222);
  const plankDeck = timberGrain(0xa87c4f);
  const creamSail = paint('silk', 0xf3e8d0);
  const heraldicGold = paint('silk', 0xd99b26);
  const hempShroud = paint('thatch', 0x876c46);
  const cannonBronze = forgedMetal(0x3a3f4b);
  const cabinGlow = paint('glaze', 0xffc94a);

  const cx = 38;
  sculptSailingShipHull(g, {
    cx,
    zStern: 16,
    zBow: 140,
    draftY: 15,
    deckY: 30,
    maxHalfBeam: 24,
    highSternLevels: 2,
    copperFn: tarredBottom,
    hullDarkFn: darkOakHull,
    hullMainFn: warmOakHull,
    waleGoldFn: gildedWale,
    deckFn: plankDeck,
  });

  // Broadside gunports & 4 pairs of projecting bronze naval cannon barrels (`z = 58, 72, 86, 100`)!
  for (const gz of [58, 72, 86, 100]) {
    for (const s of [-1, 1]) {
      g.box(cx + s * 21, 24, gz - 1, cx + s * 27, 26, gz + 1, cannonBronze, MAT_METAL);
      g.box(cx + s * 20, 23, gz - 2, cx + s * 22, 27, gz + 2, crimsonBulwark);
    }
  }

  // Towering 3-tier Baroque High Sterncastle (`z = 12..48, y = 31..68`) with gilded gallery windows & 3 stern lanterns!
  g.box(cx - 17, 31, 15, cx + 17, 46, 48, darkOakHull);
  g.box(cx - 15, 46, 13, cx + 15, 58, 38, crimsonBulwark);
  g.box(cx - 16, 58, 12, cx + 16, 60, 39, gildedWale, MAT_METAL);
  // Sloped stern admiral gallery windows (`z = 12..14, y = 47..56`) + 3 wrought-iron & gold stern beacons
  g.box(cx - 11, 48, 12, cx + 11, 55, 13, cabinGlow, MAT_GLOW);
  for (const gx of [cx - 11, cx - 4, cx + 4, cx + 11]) {
    g.box(gx, 47, 11, gx + 1, 56, 13, gildedWale, MAT_METAL);
  }
  for (const lx of [cx - 11, cx, cx + 11]) {
    stampCoachLantern(g, lx, lx === cx ? 63 : 60, 10, gildedWale, cabinGlow);
  }

  // Raised forecastle (`z = 116..138, y = 31..43`), gilded lion figurehead & long bowsprit (`z = 132..168`)
  g.box(cx - 13, 31, 116, cx + 13, 40, 134, darkOakHull);
  g.box(cx - 14, 40, 115, cx + 14, 41, 135, plankDeck);
  g.ellipsoid(cx, 37, 142, 3.2, 4.0, 5.2, gildedWale, MAT_METAL);
  strand(g, [[cx, 36, 130], [cx, 47, 150], [cx, 56, 168]], warmOakHull, 2.2);

  // Three Masts: Foremast (`z = 112, top = 126`), Tall Mainmast (`z = 76, top = 140`), Mizzenmast (`z = 38, top = 114`)!
  const masts = [
    { z: 112, top: 126, crowY: 92 },
    { z: 76, top: 140, crowY: 102 },
    { z: 38, top: 114, crowY: 82 },
  ];
  for (const m of masts) {
    strand(g, [[cx, 16, m.z], [cx, m.top, m.z - 2]], warmOakHull, 2.5);
    lathe(g, cx, m.z - 1, [[m.crowY, 4.8], [m.crowY + 4, 5.5]], darkOakHull);
    for (const s of [-1, 1]) {
      strand(g, [[cx + s * 19, 34, m.z - 1], [cx, m.crowY, m.z - 1]], hempShroud, 1.0);
    }
  }
  strand(g, [[cx, 134, 74], [cx, 120, 110], [cx, 55, 166]], hempShroud, 1.0);
  strand(g, [[cx, 108, 36], [cx, 134, 74]], hempShroud, 1.0);

  // Billowing square sails on Foremast (`z = 112`) & Mainmast (`z = 76`) with crimson/gold sunburst crosses (`drape`)!
  for (const [mz, yLow, yHigh, halfW] of [
    [112, 50, 86, 21],
    [111, 96, 120, 15],
    [76, 50, 96, 26],
    [75, 106, 132, 18],
  ]) {
    g.box(cx - halfW, yLow, mz, cx + halfW, yLow + 1, mz + 1, darkOakHull);
    g.box(cx - halfW, yHigh, mz, cx + halfW, yHigh + 1, mz + 1, darkOakHull);
    drape(
      g,
      halfW * 2,
      yHigh - yLow,
      (iu, iv) => {
        const u = iu / (halfW * 2);
        const v = iv / (yHigh - yLow);
        const belly = Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 9);
        return [
          cx - halfW + iu,
          yLow + iv,
          mz + 1 + belly,
        ];
      },
      (ux, uy, uz) => {
        const midY = Math.floor((yLow + yHigh) / 2);
        const onCross = (Math.abs(ux - cx) <= 2 && Math.abs(uy - midY) <= 10) || (Math.abs(uy - midY) <= 2 && Math.abs(ux - cx) <= 10);
        return onCross ? crimsonBulwark(ux, uy, uz) : uy <= yLow + 3 ? heraldicGold(ux, uy, uz) : creamSail(ux, uy, uz);
      },
      MAT_SOLID
    );
    weldLatestDrape(g, halfW * 2, yHigh - yLow, [0, 0, -1], darkOakHull, MAT_SOLID);
  }

  // Mizzenmast diagonal Lateen Yard & triangular Lateen Sail (`z = 14..48, y = 60..108`)!
  strand(g, [[cx, 62, 48], [cx, 106, 14]], darkOakHull, 1.6);
  drape(
    g,
    24,
    24,
    (iu, iv) => {
      const u = iu / 24; // along yard from forward `(62, 48)` to aft peak `(106, 14)`
      const v = iv / 24; // from boom/clew `(62, 20)` up to yard
      const yYard = 62 + u * 44;
      const zYard = 48 - u * 34;
      const yClew = 62;
      const zClew = 48 - u * 28;
      return [
        cx + Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 5),
        clampIdx(yClew + v * (yYard - yClew), 58, 108),
        clampIdx(zClew + v * (zYard - zClew), 13, 50),
      ];
    },
    (ux, uy, uz) => ((uy + uz) % 14 < 3 ? heraldicGold(ux, uy, uz) : creamSail(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 24, 24, [-1, 0, 0], warmOakHull, MAT_SOLID);

  // Royal crimson swallowtail pennant at mainmast summit (`y = 135..142`)
  g.box(cx, 135, 60, cx, 141, 74, crimsonBulwark);

  return finalizeSubmergedVessel(id, g, ctx, GALLEON_ORIGIN_Y);
}

/* ============================================================================
 * 11-13. THREE `rule.index === 1` PRECISION TRANSPORT PROPS (`vs <= 0.0075m`, `max <= 1.15m`)
 * ========================================================================== */

/**
 * 11. c11_veh_northern_dog_timber_sled (北境犬拉橇, `rule.index === 1`, vs = 0.0075m, L ~ 1.09m <= 1.20m)
 * Steam-bent white-ash twin runners shod with frost-steel blades curling into gooseneck prows,
 * mortised stanchions & rawhide-webbed cargo deck, rolled wolf-pelt & oilskin expedition packs (`drape`),
 * strapped ash snowshoes, musher handlebar arch & snow-brake, and brass storm lantern.
 */
function buildNorthernDogTimberSledV3(id, ctx) {
  const g = grid(68, 72, 148, 0.0075);
  const whiteAsh = timberGrain(0xcfb58c);
  const smokedAsh = timberGrain(0x6e4b2e);
  const rawhide = paint('thatch', 0x9c7246);
  const wolfFur = paint('fur', 0xe2e8f0);
  const wolfShadow = paint('fur', 0x94a3b8);
  const oilskinPack = paint('silk', 0x3f5e4d);
  const crimsonStrap = paint('silk', 0x992222);
  const frostSteel = forgedMetal(0x94a7bd);
  const blackIron = forgedMetal(0x252932);
  const brassLamp = forgedMetal(0xd4a13e);
  const lanternAmber = paint('glaze', 0xffbf3b);

  const xL = 14;
  const xR = 53;

  // Twin frost-steel-shod steam-bent ash runners (`z = 6..126` grounded at `y = 0..4`) curling up into gooseneck prows (`z = 122..144`)!
  for (const rx of [xL, xR]) {
    g.box(rx - 2, 0, 6, rx + 2, 1, 124, frostSteel, MAT_METAL);
    g.box(rx - 2, 2, 5, rx + 2, 4, 125, smokedAsh);
    // Curved gooseneck prow rising from `(rx, 3, 123)` to `(rx, 26, 143)` and looping back to brush-bow `(rx, 24, 126)`!
    const prowPts = [];
    for (let k = 0; k <= 14; k += 1) {
      const t = k / 14;
      prowPts.push([
        rx,
        Math.round(3 + Math.pow(t, 0.85) * 23),
        Math.round(123 + Math.sin(t * Math.PI * 0.72) * 20),
      ]);
    }
    strand(g, prowPts, whiteAsh, 2.0);
    strand(g, [prowPts[prowPts.length - 1], [rx, 22, 122]], whiteAsh, 1.8);

    // 5 Vertical mortised ash stanchions (`z = 22, 46, 70, 94, 118`) lifting sled basket clear of deep snow
    for (const sz of [22, 46, 70, 94, 118]) {
      g.box(rx - 2, 4, sz - 1, rx + 2, 21, sz + 2, smokedAsh);
    }
  }
  // Curved forward brush-bow bumper arch (`z = 126..144, y = 21..25`) & transverse cross-benches
  const bowArc = [];
  for (let k = 0; k <= 16; k += 1) {
    const u = k / 16;
    bowArc.push([
      Math.round(xL + u * (xR - xL)),
      23,
      Math.round(128 + Math.sin(u * Math.PI) * 15),
    ]);
  }
  strand(g, bowArc, whiteAsh, 1.9);
  for (const sz of [22, 46, 70, 94, 118]) {
    g.box(xL - 1, 18, sz - 1, xR + 1, 21, sz + 2, smokedAsh);
  }

  // Slatted ash & rawhide-webbed cargo basket bed (`y = 21..23, z = 20..126`) + flared side rails (`y = 23..40`)
  for (let sx = xL + 2; sx <= xR - 2; sx += 4) {
    g.box(sx, 21, 20, sx + 2, 22, 126, whiteAsh);
  }
  g.box(xL, 20, 22, xR, 20, 124, rawhide);
  for (const [rx, dir] of [
    [xL, -1],
    [xR, 1],
  ]) {
    strand(g, [[rx + dir * 2, 38, 22], [rx + dir * 2, 34, 80], [rx, 24, 126]], whiteAsh, 1.6);
    for (let lz = 26; lz <= 118; lz += 10) {
      strand(g, [[rx, 21, lz], [rx + dir * 2, 36 - Math.floor(((lz - 22) * 10) / 100), lz + 4]], rawhide, 0.9);
    }
  }

  // Expedition payload: olive oilskin cargo pack (`z = 30..76`) with buckled tarpaulin flap (`drape`),
  // plush rolled snow-wolf fur sleeping bag (`z = 78..108`), coiled dog-harness leather & strapped snowshoe!
  g.box(19, 23, 30, 48, 44, 76, oilskinPack);
  drape(
    g,
    28,
    16,
    (iu, iv) => [
      clampIdx(49 + Math.round(Math.sin((iv / 16) * Math.PI) * 1.4), 46, 53),
      44 - iv,
      34 + iu,
    ],
    (ux, uy, uz) => (uz === 42 || uz === 54 ? crimsonStrap(ux, uy, uz) : oilskinPack(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 28, 16, [-2, 0, 0], oilskinPack, MAT_SOLID);

  g.ellipsoid(33, 33, 92, 13, 9.5, 13, wolfShadow);
  g.ellipsoid(33, 38, 92, 11, 6.5, 11, wolfFur);
  g.box(21, 24, 90, 45, 45, 93, crimsonStrap);
  // Woven ash snowshoe lashed on top of cargo (`y = 45..47, z = 36..68`)
  g.ellipsoid(33, 46, 52, 7.5, 1.4, 15, rawhide);

  // Rear musher curved handlebar arch (`z = 16..24, y = 21..66`), forged iron claw snow-brake & hanging brass storm lantern!
  strand(
    g,
    [
      [xL, 22, 22],
      [xL - 1, 58, 16],
      [24, 66, 15],
      [43, 66, 15],
      [xR + 1, 58, 16],
      [xR, 22, 22],
    ],
    smokedAsh,
    2.0
  );
  g.box(24, 65, 14, 43, 68, 17, rawhide);
  // Iron claw snow-brake pedal between rear runner tails (`z = 10..22, y = 2..19`)
  strand(g, [[33, 19, 21], [33, 3, 11]], blackIron, 1.8, MAT_METAL);
  stampCoachLantern(g, xR + 4, 48, 20, brassLamp, lanternAmber);
  g.box(xR, 52, 18, xR + 4, 54, 21, blackIron, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 12. c11_veh_highalt_sounding_aerostat (探空气球篮, `rule.index === 1`, vs = 0.0074m, H ~ 1.11m <= 1.20m)
 * Woven rattan & leather-reinforced meteorological sounding basket with canvas ballast sandbags,
 * brass barometer & anemometer cups, central aether-flame burner (`MAT_GLOW`), 4 braided rigging cables,
 * and ribbed tear-drop striped silk sounding balloon envelope crowned with a brass relief valve.
 */
function buildHighaltSoundingAerostatV3(id, ctx) {
  const g = grid(74, 152, 74, 0.0074);
  const rattanWeave = paint('thatch', 0xc49a5b);
  const darkWicker = timberGrain(0x7c532d);
  const leatherTrim = paint('fur', 0x4f301c);
  const sandbagCanvas = paint('thatch', 0xd6c5a3);
  const silkIvory = paint('silk', 0xf6eedc);
  const silkCobalt = paint('silk', 0x24569c);
  const silkVermilion = paint('silk', 0xc83a2e);
  const hempNet = paint('timber', 0x8c6d43);
  const brassInst = forgedMetal(0xdea83e);
  const darkIron = forgedMetal(0x2b303b);
  const burnerFlame = paint('glaze', 0x38f2e6);

  const cx = 37;
  const cz = 37;

  // Woven rattan sounding basket (`x/z = cx +- 12, y = 0..28`) with leather corner bumpers & hollow instrument cockpit
  g.box(cx - 12, 0, cz - 12, cx + 12, 3, cz + 12, leatherTrim);
  g.box(cx - 12, 3, cz - 12, cx + 12, 26, cz + 12, rattanWeave);
  g.box(cx - 13, 24, cz - 13, cx + 13, 28, cz + 13, leatherTrim);
  g.clearBox(cx - 9, 5, cz - 9, cx + 9, 29, cz + 9);
  for (const sx of [-12, 12]) {
    for (const sz of [-12, 12]) {
      g.box(cx + sx - (sx > 0 ? 1 : 0), 0, cz + sz - (sz > 0 ? 1 : 0), cx + sx + (sx < 0 ? 1 : 0), 27, cz + sz + (sz < 0 ? 1 : 0), leatherTrim);
    }
  }

  // Hanging canvas ballast sandbags & projecting brass anemometer / barometer boom (`+X`)!
  for (const [bx, bz] of [
    [cx - 14, cz - 6],
    [cx - 14, cz + 6],
    [cx + 6, cz + 14],
    [cx - 6, cz - 14],
  ]) {
    g.ellipsoid(bx, 15, bz, 2.6, 4.2, 2.6, sandbagCanvas);
    g.box(bx - 1, 19, bz - 1, bx + 1, 24, bz + 1, hempNet);
  }
  // Brass meteorological anemometer boom (`x = cx + 13..24, y = 22..32`)
  g.box(cx + 12, 22, cz - 1, cx + 22, 24, cz + 1, brassInst, MAT_METAL);
  g.box(cx + 21, 24, cz, cx + 22, 31, cz, brassInst, MAT_METAL);
  for (const [ax, az] of [
    [25, 0],
    [19, 3],
    [19, -3],
  ]) {
    g.ellipsoid(cx + ax, 31, cz + az, 1.8, 1.5, 1.8, brassInst, MAT_METAL);
  }
  // Interior brass barometer console
  g.box(cx - 8, 5, cz - 8, cx + 8, 14, cz - 5, darkWicker);
  g.ellipsoid(cx, 16, cz - 6, 3.0, 3.0, 1.4, brassInst, MAT_METAL);

  // 4 Forged iron & rope suspension uprights (`y = 28..52`) + central brass load hoop & glowing aether burner!
  for (const sx of [-11, 11]) {
    for (const sz of [-11, 11]) {
      strand(g, [[cx + sx, 27, cz + sz], [cx + Math.sign(sx) * 7, 52, cz + Math.sign(sz) * 7]], darkIron, 1.3, MAT_METAL);
    }
  }
  g.box(cx - 8, 49, cz - 8, cx + 8, 51, cz + 8, brassInst, MAT_METAL);
  lathe(g, cx, cz, [[40, 3.2], [45, 2.4], [50, 3.8]], brassInst, MAT_METAL);
  g.ellipsoid(cx, 48, cz, 2.8, 4.5, 2.8, burnerFlame, MAT_GLOW);

  // Ribbed tear-drop High-Altitude Sounding Balloon Envelope (`y = 51..145`, max radius `27` cells at `y = 104`)!
  for (let y = 51; y <= 145; y += 1) {
    const t = (y - 51) / 94; // 0 = throat, 0.58 = equator, 1.0 = crown
    const r =
      t < 0.58
        ? 7.0 + Math.pow(Math.sin((t / 0.58) * Math.PI * 0.5), 0.85) * 16.5
        : Math.max(3.0, Math.cos(((t - 0.58) / 0.42) * Math.PI * 0.48) * 23.5);
    const ir = Math.ceil(r) + 1;
    const isNetHoop = (y - 51) % 14 === 0;

    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const ang = Math.atan2(dz, dx) + Math.PI; // 0 .. 2*PI
        const gore = Math.floor((ang / (Math.PI * 2)) * 12) % 3;
        const isGoreSeam = Math.abs(((ang / (Math.PI * 2)) * 12) % 1) < 0.09;
        const col =
          (isNetHoop || isGoreSeam) && d >= r - 1.1
            ? hempNet
            : gore === 0
              ? silkIvory
              : gore === 1
                ? silkCobalt
                : silkVermilion;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
      }
    }
  }

  // Brass apex pressure-relief valve & survey pennant (`y = 144..150`)
  lathe(g, cx, cz, [[144, 5.5], [147, 3.0], [150, 1.4]], brassInst, MAT_METAL);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 13. c11_veh_deepwell_vertical_hoistpod (垂直吊运舱, `rule.index === 1`, vs = 0.0074m, H ~ 1.11m <= 1.20m)
 * Heavy octagonal riveted black-iron & bronze Deepwell shaft elevator pod with base shock-absorber skids,
 * oak deck, waist-high steel armor plates, sliding lattice safety gate, brass brake lever, side guide-rail
 * shoes with toothed bronze anti-fall ratchet cams, crystal miner's beacon (`MAT_GLOW`), domed rockfall
 * shield, and overhead twin-sheave hoist pulley yoke.
 */
function buildDeepwellVerticalHoistpodV3(id, ctx) {
  const g = grid(76, 152, 76, 0.0074);
  const blackIron = forgedMetal(0x232730);
  const forgedSteel = forgedMetal(0x4e5869);
  const bronzeGear = forgedMetal(0xc48438);
  const brassTrim = forgedMetal(0xe2ad44);
  const heavyOak = timberGrain(0x634127);
  const oiledPlank = timberGrain(0x94663e);
  const hazardCrimson = paint('silk', 0xa62626);
  const beaconCyan = paint('glaze', 0x38f2e6);

  const cx = 38;
  const cz = 38;

  // Helper for octagonal plan `[cx - r .. cx + r, cz - r .. cz + r]` with corner bevel `bevel`
  const stampOctagon = (y0, y1, r, bevel, wallThick, colorFn, mat = MAT_SOLID) => {
    for (let y = y0; y <= y1; y += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          const oct = Math.max(adx, adz, adx + adz - (r - bevel));
          if (oct > r) continue;
          if (wallThick > 0 && oct < r - wallThick) continue;
          g.set(cx + dx, y, cz + dz, colorFn(cx + dx, y, cz + dz), mat);
        }
      }
    }
  };

  // 1. Heavy spring-buffered iron landing skids (`y = 0..8`) & planked oak cabin floor (`y = 8..13`)
  for (const s of [-12, 12]) {
    g.box(cx - 19, 0, cz + s - 2, cx + 19, 3, cz + s + 2, blackIron, MAT_METAL);
    for (const bx of [-14, 0, 14]) {
      g.box(cx + bx - 2, 3, cz + s - 2, cx + bx + 2, 8, cz + s + 2, bronzeGear, MAT_METAL);
    }
  }
  stampOctagon(8, 11, 21, 6, 0, blackIron, MAT_METAL);
  stampOctagon(12, 13, 19, 5, 0, oiledPlank, MAT_SOLID);

  // 2. Waist-high riveted armor steel tub (`y = 14..46`) with crimson warning band & front sliding lattice gate (`+Z`)
  stampOctagon(14, 46, 21, 6, 2, forgedSteel, MAT_METAL);
  stampOctagon(43, 46, 22, 6, 2, bronzeGear, MAT_METAL);
  stampOctagon(28, 31, 21, 6, 2, hazardCrimson, MAT_SOLID);
  // Carve front `+Z` boarding gate opening (`x = cx - 9..cx + 9, y = 14..98, z = cz + 15..cz + 23`) & fill with sliding bronze diamond lattice!
  g.clearBox(cx - 9, 14, cz + 15, cx + 9, 98, cz + 24);
  for (let gx = cx - 8; gx <= cx + 8; gx += 4) {
    g.box(gx, 14, cz + 20, gx + 1, 92, cz + 21, bronzeGear, MAT_METAL);
  }
  for (let gy = 18; gy <= 90; gy += 16) {
    g.box(cx - 9, gy, cz + 20, cx + 9, gy + 1, cz + 21, blackIron, MAT_METAL);
  }

  // 3. Eight structural iron cage pillars (`y = 46..104`) + upper protective iron mesh bars
  const pillarOffsets = [
    [-21, -9],
    [-21, 9],
    [21, -9],
    [21, 9],
    [-9, -21],
    [9, -21],
    [-9, 21],
    [9, 21],
  ];
  for (const [ox, oz] of pillarOffsets) {
    g.box(cx + ox - 1, 14, cz + oz - 1, cx + ox + 1, 105, cz + oz + 1, blackIron, MAT_METAL);
  }
  stampOctagon(74, 76, 21, 6, 1, blackIron, MAT_METAL);
  stampOctagon(102, 106, 22, 6, 2, bronzeGear, MAT_METAL);

  // 4. Twin lateral shaft Guide-Rail Shoes (`-X` & `+X`, `x = cx +- 24`) + Toothed Bronze Anti-Fall Cam Gears!
  for (const s of [-1, 1]) {
    const gx = cx + s * 24;
    g.box(gx - 2, 10, cz - 5, gx + 2, 108, cz + 5, blackIron, MAT_METAL);
    // C-channel guide shoe jaws at bottom (`y = 14..24`) & top (`y = 94..104`)
    for (const jy of [14, 94]) {
      g.box(gx + s * 2, jy, cz - 6, gx + s * 6, jy + 8, cz + 6, forgedSteel, MAT_METAL);
      g.clearBox(gx + s * 4, jy + 1, cz - 3, gx + s * 7, jy + 7, cz + 3);
    }
    // Toothed bronze anti-fall cam-ratchet gear wheel (`y = 60, z = cz`)!
    g.ellipsoid(gx + s * 2, 60, cz, 2.0, 9.5, 9.5, bronzeGear, MAT_METAL);
    for (let t = 0; t < 8; t += 1) {
      const ang = (t * Math.PI) / 4;
      g.box(
        gx + s * 1,
        Math.round(60 + Math.sin(ang) * 10),
        Math.round(cz + Math.cos(ang) * 10),
        gx + s * 3,
        Math.round(61 + Math.sin(ang) * 10),
        Math.round(cz + Math.cos(ang) * 10),
        brassTrim,
        MAT_METAL
      );
    }
  }

  // 5. Interior operator brass control lever console, wooden tool crate & ceiling crystal beacon (`MAT_GLOW`)
  g.box(cx - 16, 14, cz - 14, cx - 6, 26, cz - 4, heavyOak);
  g.box(cx + 8, 14, cz - 14, cx + 16, 36, cz - 8, blackIron, MAT_METAL);
  strand(g, [[cx + 12, 36, cz - 11], [cx + 12, 48, cz - 4]], brassTrim, 1.3, MAT_METAL);
  lathe(g, cx, cz, [[94, 4.5], [99, 5.2], [102, 4.0]], beaconCyan, MAT_GLOW);

  // 6. Stepped Domed Steel Rockfall Canopy (`y = 106..120`) + Twin-Sheave Cast-Iron Hoist Pulley Yoke (`y = 120..150`)!
  for (let k = 0; k <= 12; k += 1) {
    const r = Math.max(8, 22 - Math.floor((k * 13) / 12));
    stampOctagon(106 + k, 107 + k, r, Math.max(2, Math.floor(r * 0.28)), 0, k % 4 === 0 ? bronzeGear : forgedSteel, MAT_METAL);
  }
  // Heavy overhead hoist crosshead yoke, twin grooved cable sheaves (`x = cx +- 8, y = 132`) & top suspension clevis (`y = 140..150`)
  g.box(cx - 14, 119, cz - 5, cx + 14, 138, cz + 5, blackIron, MAT_METAL);
  for (const sx of [-8, 8]) {
    g.ellipsoid(cx + sx, 132, cz, 2.2, 8.5, 8.5, bronzeGear, MAT_METAL);
    g.ellipsoid(cx + sx, 132, cz, 2.8, 3.2, 3.2, brassTrim, MAT_METAL);
  }
  g.box(cx - 5, 138, cz - 4, cx + 5, 149, cz + 4, forgedSteel, MAT_METAL);
  g.clearBox(cx - 2, 142, cz - 5, cx + 2, 146, cz + 5);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * V3 PART 1/2 SPEC REGISTRY & UPGRADE ADAPTER (13 ITEMS; `merchantWagon.js` UNTOUCHED!)
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeSubmergedBounds(span, vs, originY) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: originY, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + originY).toFixed(5), z: +(d / 2).toFixed(5) }),
  });
}

export const TRANSPORT_PART1_V3_SPECS = Object.freeze({
  c11_veh_gilded_noble_carriage: {
    build: buildGildedNobleCarriageV3,
    vs: 0.028,
    span: [71, 92, 117],
  },
  c11_veh_double_row_stagecoach: {
    build: buildDoubleRowStagecoachV3,
    vs: 0.028,
    span: [68, 82, 115],
  },
  c11_veh_dwarven_armored_orecart: {
    build: buildDwarvenArmoredOrecartV3,
    vs: 0.024,
    span: [52, 68, 89],
  },
  c11_veh_birch_carved_outing_cart: {
    build: buildBirchCarvedOutingCartV3,
    vs: 0.025,
    span: [63, 80, 99],
  },
  c11_veh_ironthorn_heavy_caisson: {
    build: buildIronthornHeavyCaissonV3,
    vs: 0.028,
    span: [68, 71, 97],
  },
  c11_veh_roving_potion_vending_cart: {
    build: buildRovingPotionVendingCartV3,
    vs: 0.026,
    span: [72, 87, 83],
  },
  c11_veh_painted_troupe_caravan: {
    build: buildPaintedTroupeCaravanV3,
    vs: 0.028,
    span: [70, 89, 117],
  },
  c11_veh_single_axle_mail_gig: {
    build: buildSingleAxleMailGigV3,
    vs: 0.024,
    span: [59, 72, 91],
  },
  c11_veh_greysail_brigantine_clipper: {
    build: buildGreysailBrigantineClipperV3,
    vs: CLIPPER_VS,
    originY: CLIPPER_ORIGIN_Y,
    span: [45, 131, 153],
  },
  c11_veh_oceangoing_threemast_galleon: {
    build: buildOceangoingThreemastGalleonV3,
    vs: GALLEON_VS,
    originY: GALLEON_ORIGIN_Y,
    span: [55, 143, 163],
  },
  c11_veh_northern_dog_timber_sled: {
    build: buildNorthernDogTimberSledV3,
    vs: 0.0075,
    span: [49, 69, 141],
  },
  c11_veh_highalt_sounding_aerostat: {
    build: buildHighaltSoundingAerostatV3,
    vs: 0.0074,
    span: [47, 151, 47],
  },
  c11_veh_deepwell_vertical_hoistpod: {
    build: buildDeepwellVerticalHoistpodV3,
    vs: 0.0074,
    span: [61, 150, 45],
  },
});

export function upgradeTransportPart1Entry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = TRANSPORT_PART1_V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds =
    typeof spec.originY === 'number'
      ? makeSubmergedBounds(spec.span, spec.vs, spec.originY)
      : makeGroundedBounds(spec.span, spec.vs);

  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds,
          })
        : c
    )
  );

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
        const baseDispose = handle.dispose.bind(handle);
        let cancel = ctx.scope.onDispose(() => {
          cancel = null;
          baseDispose();
        });
        handle.dispose = () => {
          if (typeof cancel === 'function') {
            const fn = cancel;
            cancel = null;
            fn();
          }
          baseDispose();
        };
      }
      return handle;
    },
  });
}
