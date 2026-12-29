/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_crispy_skin_whole_roast_chicken.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Crispy-skin whole roast chicken on a grooved walnut tavern carving platter with
 * perimeter juice trench and inlaid brass corner pins: plump honey-golden roast
 * chicken trussed with butcher's twine, tucked wings, raised drumsticks with bone
 * tips, halved roasted lemon tucked inside the cavity, surrounded by roasted baby
 * potatoes, glazed carrots, roasted shallots, and fresh rosemary sprigs.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_crispy_skin_whole_roast_chicken';

export const spec = Object.freeze({
  id: entryId,
  name: '脆皮整只烤鸡',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.114 }),
  serving: Object.freeze({ portions: 4, style: 'shared_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast_platter', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.18, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.18, 0.32]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 70;
const GRID_H = 32;
const GRID_D = 54;
const CX = 35;
const CZ = 27;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Signed distance to a rounded rectangle centered at (0, 0) with half-extents (hx, hz) and corner radius r.
 */
function sdRoundedRect(dx, dz, hx, hz, r) {
  const qx = Math.abs(dx) - (hx - r);
  const qz = Math.abs(dz) - (hz - r);
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
}

/**
 * Builds the flat grounded walnut tavern carving platter at gy = 0..4 with
 * beveled rim, recessed perimeter juice trench filled with savory roast jus,
 * and four burnished brass corner pins.
 */
function buildCarvingPlatter(g, pal) {
  const halfX = 32.5;
  const halfZ = 23.5;
  const cornerR = 7.0;

  for (let y = 0; y <= 4; y += 1) {
    // Subtle lower bevel at gy = 0 so the board sits firmly grounded with crisp shadow reveal
    const inset = y === 0 ? 1.2 : 0;
    const hx = halfX - inset;
    const hz = halfZ - inset;

    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -33; dx <= 33; dx += 1) {
        const d = sdRoundedRect(dx, dz, hx, hz, cornerR);
        if (d > 0) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Recessed juice trench carved into top face (gy = 4) around d in [-4.8, -2.9]
        if (y === 4 && d <= -2.9 && d >= -4.8) {
          continue;
        }

        // Subtle roast jus sheen pooling along the floor of the juice trench at gy = 3
        if (y === 3 && d <= -3.1 && d >= -4.6) {
          g.set(x, y, z, pal.roastJus(x, y, z), 'glaze');
          continue;
        }

        // Wood plank joinery lines along Z for handcrafted butcher-block character
        const isSeam = Math.abs((z - CZ) % 10) === 5 && y >= 3;
        let colorFn = pal.walnutMid;
        if (y === 0) {
          colorFn = pal.walnutDark;
        } else if (d > -1.3) {
          colorFn = pal.walnutRim;
        } else if (isSeam) {
          colorFn = pal.walnutDark;
        } else if (Math.floor((z - CZ + 25) / 10) % 2 === 0) {
          colorFn = pal.walnutWarm;
        }

        g.set(x, y, z, colorFn(x, y, z), 'timber');
      }
    }
  }

  // Four inlaid burnished brass corner pins at gy = 4..5
  const pinOffsets = [
    [-28, -19],
    [28, -19],
    [-28, 19],
    [28, 19],
  ];
  for (const [pdx, pdz] of pinOffsets) {
    const px = CX + pdx;
    const pz = CZ + pdz;
    for (let oz = -1; oz <= 1; oz += 1) {
      for (let ox = -1; ox <= 1; ox += 1) {
        if (Math.hypot(ox, oz) <= 1.2) {
          const isCenter = ox === 0 && oz === 0;
          g.set(px + ox, 4, pz + oz, (isCenter ? pal.brassBright : pal.brassMid)(px + ox, 4, pz + oz), 'brass');
          if (isCenter) {
            g.set(px, 5, pz, pal.brassBright(px, 5, pz), 'brass');
          }
        }
      }
    }
  }
}

/**
 * Sculpts the whole plump honey-golden crispy-skin roast chicken centered on the platter,
 * complete with breast ridge, tucked wings, raised drumsticks with exposed bone tips,
 * butcher's twine trussing, and a halved roasted lemon tucked into the rear cavity.
 */
function buildRoastChicken(g, pal, isLod1) {
  const bx = CX - 2;
  const by = 12.2;
  const bz = CZ;

  // 1. Plump roasted chicken torso with high rounded breast crest and rear cavity opening
  for (let dy = -8; dy <= 10; dy += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -17; dx <= 16; dx += 1) {
        // Taper neck slightly toward -X and widen breast toward -X/+Y
        const nx = dx / 15.6;
        const breastLift = Math.max(0, 1 - Math.abs(nx + 0.15) * 1.15) * 2.2;
        const keelPinch = dy > 0 ? Math.max(0, 1 - Math.abs(dz) / 5.5) * 1.35 : 0;
        const localRy = 7.2 + breastLift + (dy > 0 ? keelPinch * 0.4 : 0);
        const localRz = 10.8 * (1 - 0.14 * Math.max(0, -nx)) * (1 - 0.08 * Math.max(0, nx));

        const ny = dy / localRy;
        const nz = dz / localRz;
        const d = nx * nx + ny * ny + nz * nz;
        if (d > 1.0) continue;

        const x = Math.round(bx + dx);
        const y = Math.round(by + dy);
        const z = Math.round(bz + dz);
        if (y < 5 || y >= GRID_H - 1) continue;

        // Carve shallow rear cavity recess on +X end to hold the halved roasted lemon
        if (dx >= 11 && Math.hypot(dy + 0.5, dz) < 4.6) {
          continue;
        }

        // Honey-golden crispy skin shading: deepest roast mahogany along the high breast ridge
        const h = hash2D(x * 3 + y, z * 5 - y, 41);
        let colorFn = pal.skinGolden;
        let mat = 'glaze';

        if (dy >= 5.5 && Math.abs(dz) < 5.5) {
          colorFn = h > 0.55 ? pal.skinMahogany : pal.skinAmber;
        } else if (dy >= 2.5) {
          colorFn = h > 0.7 ? pal.skinAmber : pal.skinHoney;
        } else if (dy <= -4.0) {
          colorFn = pal.skinDeep;
        } else {
          colorFn = h > 0.4 ? pal.skinGolden : pal.skinHoney;
        }

        // Fine roasted black pepper & herb skin flecks (LOD0 only)
        if (!isLod1 && dy >= 1 && d >= 0.78 && h > 0.935) {
          colorFn = pal.pepperSpeck;
          mat = 1;
        }

        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }

  // 2. Tucked wings folded neatly along both flanks (-Z and +Z)
  for (const side of [-1, 1]) {
    const wingUpper = [
      [bx - 8, 12.2, bz + side * 9.8],
      [bx - 4, 10.6, bz + side * 12.0],
      [bx + 1, 9.2, bz + side * 11.8],
    ];
    strand(g, wingUpper, pal.skinAmber, 2.1, 'glaze');

    // Folded wingtip tucked back under the shoulder
    const wingTip = [
      [bx + 1, 9.2, bz + side * 11.8],
      [bx - 3, 7.6, bz + side * 11.6],
      [bx - 9, 8.2, bz + side * 10.4],
    ];
    strand(g, wingTip, pal.skinMahogany, 1.35, 'glaze');
  }

  // 3. Plump thighs & raised crossed drumsticks with pale exposed knuckle bones
  for (const side of [-1, 1]) {
    // Plump thigh cushion on the rear flank
    g.ellipsoid(
      bx + 6.5,
      11.5,
      bz + side * 9.8,
      5.8,
      4.8,
      3.8,
      pal.skinHoney,
      'glaze'
    );

    // Meaty lower drumstick curving upward and inward toward the rear
    const drumMeat = [
      [bx + 8.5, 13.5, bz + side * 9.5],
      [bx + 12.5, 16.5, bz + side * 8.0],
      [bx + 15.5, 19.6, bz + side * 5.8],
      [bx + 17.6, 22.0, bz + side * 3.8],
    ];
    strand(g, drumMeat.slice(0, 3), pal.skinAmber, 2.35, 'glaze');
    strand(g, drumMeat.slice(2), pal.skinMahogany, 1.65, 'glaze');

    // Exposed roasted ankle bone shaft & pale knuckle knob
    const bonePts = [
      [bx + 17.6, 22.0, bz + side * 3.8],
      [bx + 19.6, 23.8, bz + side * 2.5],
      [bx + 21.0, 25.0, bz + side * 1.9],
    ];
    strand(g, bonePts, pal.boneIvory, 0.9, 1);
    g.ellipsoid(bx + 21.2, 25.2, bz + side * 1.8, 1.35, 1.2, 1.25, pal.boneTip, 1);
  }

  // 4. Butcher's twine trussing: ankle tie + twin loops around thighs & breast
  const ankleTie = [
    [bx + 18.2, 22.5, bz - 3.6],
    [bx + 18.5, 23.0, bz],
    [bx + 18.2, 22.5, bz + 3.6],
    [bx + 18.0, 21.6, bz],
    [bx + 18.2, 22.5, bz - 3.6],
  ];
  strand(g, ankleTie, pal.twineLight, 0.55, 'fabric');

  // Mid-body trussing cord cinching the wings and thighs snugly
  for (const xTie of [bx - 4, bx + 5]) {
    const tiePts = [];
    for (let i = 0; i <= 16; i += 1) {
      const ang = (i / 16) * Math.PI;
      const tz = bz + Math.cos(ang) * 12.4;
      const ty = 8.0 + Math.sin(ang) * 12.4;
      tiePts.push([xTie, ty, tz]);
    }
    strand(g, tiePts, pal.twineDark, 0.45, 'fabric');
  }

  // 5. Halved roasted lemon tucked inside the rear cavity (+X opening)
  const lx = bx + 14.2;
  const ly = 11.4;
  const lz = bz;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -3; dx <= 2; dx += 1) {
        const d = (dx * dx) / (3.4 * 3.4) + (dy * dy + dz * dz) / (4.1 * 4.1);
        if (d > 1.0) continue;

        const x = Math.round(lx + dx);
        const y = Math.round(ly + dy);
        const z = Math.round(lz + dz);
        const rFace = Math.hypot(dy, dz);

        let colorFn = pal.lemonRind;
        let mat = 'glaze';
        if (dx >= 1) {
          // Flat caramelized cut citrus face showing pith ring & juicy segments
          const ang = Math.atan2(dy, dz);
          const isSpoke = Math.abs(Math.sin(ang * 4)) < 0.16 && rFace < 3.1;
          if (rFace > 3.2) {
            colorFn = pal.lemonChar;
            mat = 1;
          } else if (rFace > 2.6 || isSpoke) {
            colorFn = pal.lemonPith;
            mat = 1;
          } else {
            colorFn = pal.lemonFlesh;
          }
        } else if (dy > 2) {
          colorFn = pal.lemonBright;
        }

        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }
}

/**
 * Sculpts a roasted baby potato (whole or halved showing creamy golden flesh).
 */
function stampBabyPotato(g, pal, cx, cz, rx, ry, rz, halved) {
  const padX = Math.ceil(rx) + 1;
  const padZ = Math.ceil(rz) + 1;
  const padY = Math.ceil(ry) + 1;

  for (let dy = 0; dy <= padY * 2; dy += 1) {
    for (let dz = -padZ; dz <= padZ; dz += 1) {
      for (let dx = -padX; dx <= padX; dx += 1) {
        const ny = (dy - ry) / ry;
        const d = (dx * dx) / (rx * rx) + ny * ny + (dz * dz) / (rz * rz);
        if (d > 1.0) continue;
        if (halved && dy > ry * 1.15) continue;

        const x = Math.round(cx + dx);
        const y = 5 + dy;
        const z = Math.round(cz + dz);

        let colorFn = pal.potatoSkin;
        let mat = 1;
        if (halved && dy >= Math.floor(ry * 1.05)) {
          colorFn = Math.hypot(dx / rx, dz / rz) > 0.78 ? pal.potatoChar : pal.potatoFlesh;
        } else if (dy >= ry * 1.45) {
          colorFn = pal.potatoChar;
          mat = 'glaze';
        } else if (hash2D(x, z, 53) > 0.6) {
          colorFn = pal.potatoGold;
        }

        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }
}

/**
 * Sculpts a glossy honey-glazed roasted carrot baton resting on the platter.
 */
function stampRoastedCarrot(g, pal, cx, cz, len, rad, yaw) {
  const cosA = Math.cos(yaw);
  const sinA = Math.sin(yaw);
  const span = Math.ceil(len + rad) + 1;

  for (let dy = 0; dy <= Math.ceil(rad * 2); dy += 1) {
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const lx = dx * cosA + dz * sinA;
        const lz = -dx * sinA + dz * cosA;
        if (Math.abs(lx) > len) continue;

        // Gentle taper toward one end
        const t = (lx + len) / (2 * len);
        const localR = rad * (1.08 - 0.35 * t);
        const cross = Math.hypot(lz, dy - localR);
        if (cross > localR) continue;

        const x = Math.round(cx + dx);
        const y = 5 + dy;
        const z = Math.round(cz + dz);

        let colorFn = pal.carrotGlazed;
        if (t > 0.85) {
          colorFn = pal.carrotChar;
        } else if (dy >= localR * 1.35) {
          colorFn = pal.carrotBright;
        }
        g.set(x, y, z, colorFn(x, y, z), 'glaze');
      }
    }
  }
}

/**
 * Sculpts a caramelized roasted shallot with bronzed-plum papery skin and golden heart.
 */
function stampRoastedShallot(g, pal, cx, cz, rx, ry, rz) {
  const padX = Math.ceil(rx) + 1;
  const padZ = Math.ceil(rz) + 1;
  const padY = Math.ceil(ry * 2) + 1;

  for (let dy = 0; dy <= padY; dy += 1) {
    for (let dz = -padZ; dz <= padZ; dz += 1) {
      for (let dx = -padX; dx <= padX; dx += 1) {
        const ny = (dy - ry) / ry;
        const taper = dy > ry ? 1 - 0.35 * ny : 1;
        const d = (dx * dx) / (rx * rx * taper * taper) + ny * ny + (dz * dz) / (rz * rz * taper * taper);
        if (d > 1.0) continue;

        const x = Math.round(cx + dx);
        const y = 5 + dy;
        const z = Math.round(cz + dz);

        let colorFn = pal.shallotSkin;
        if (dy >= ry * 1.4) {
          colorFn = pal.shallotChar;
        } else if (dx > rx * 0.45 && dy > ry * 0.6) {
          colorFn = pal.shallotHeart;
        }
        g.set(x, y, z, colorFn(x, y, z), 1);
      }
    }
  }
}

/**
 * Sculpts a fresh rosemary sprig with woody stem and radiating pine-green needles
 * (fine needles simplified in LOD1 so LOD1 vertices < LOD0).
 */
function stampRosemarySprig(g, pal, startX, startY, startZ, dirX, dirZ, steps, isLod1) {
  const pts = [];
  const perpX = -dirZ;
  const perpZ = dirX;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const arch = Math.sin(t * Math.PI) * 1.2;
    const sx = startX + dirX * i + perpX * Math.sin(t * 2.4) * 0.9;
    const sy = startY + arch;
    const sz = startZ + dirZ * i + perpZ * Math.sin(t * 2.4) * 0.9;
    pts.push([sx, sy, sz]);
  }

  // Woody central rosemary stem
  strand(g, pts, pal.rosemaryStem, 0, 'foliage');

  // Opposite needle pairs along the stem (sparse in LOD1, lush in LOD0)
  const stride = isLod1 ? 3 : 1;
  for (let i = 1; i < pts.length; i += stride) {
    const [sx, sy, sz] = pts[i];
    const needleFn = i % 2 === 0 ? pal.rosemaryBright : pal.rosemaryMid;
    for (const s of [-1, 1]) {
      const nx = Math.round(sx + perpX * s * 1.5 + dirX * 0.5);
      const ny = Math.round(sy + 0.5);
      const nz = Math.round(sz + perpZ * s * 1.5 + dirZ * 0.5);
      g.set(nx, ny, nz, needleFn(nx, ny, nz), 'foliage');

      if (!isLod1) {
        const tipX = Math.round(sx + perpX * s * 2.4 + dirX * 1.1);
        const tipY = Math.round(sy + 1.0);
        const tipZ = Math.round(sz + perpZ * s * 2.4 + dirZ * 1.1);
        g.set(tipX, tipY, tipZ, pal.rosemaryDeep(tipX, tipY, tipZ), 'foliage');
      }
    }
  }
}

/**
 * Arranges roasted baby potatoes, glazed carrots, roasted shallots, and fresh
 * rosemary sprigs around the roast chicken on the walnut carving platter.
 */
function buildPlatterGarnishes(g, pal, isLod1) {
  // 1. Roasted baby potatoes (mix of halved and whole)
  const potatoes = [
    { dx: -22, dz: -11, rx: 3.1, ry: 2.3, rz: 2.7, halved: true },
    { dx: -16, dz: -15, rx: 2.8, ry: 2.2, rz: 2.5, halved: false },
    { dx: -23, dz: 3, rx: 3.2, ry: 2.4, rz: 2.8, halved: true },
    { dx: -14, dz: 14, rx: 2.9, ry: 2.2, rz: 2.6, halved: false },
    { dx: 12, dz: -15, rx: 3.1, ry: 2.3, rz: 2.7, halved: true },
    { dx: 22, dz: -9, rx: 2.9, ry: 2.2, rz: 2.6, halved: false },
    { dx: 17, dz: 13, rx: 3.2, ry: 2.4, rz: 2.7, halved: true },
    { dx: 24, dz: 5, rx: 2.8, ry: 2.1, rz: 2.5, halved: false },
  ];
  for (const p of potatoes) {
    stampBabyPotato(g, pal, CX + p.dx, CZ + p.dz, p.rx, p.ry, p.rz, p.halved);
  }

  // 2. Glazed roasted carrot batons
  const carrots = [
    { dx: -5, dz: -15, len: 4.5, rad: 1.5, yaw: 0.25 },
    { dx: 4, dz: -16, len: 4.2, rad: 1.45, yaw: -0.3 },
    { dx: -22, dz: -4, len: 4.0, rad: 1.4, yaw: 1.25 },
    { dx: -4, dz: 15, len: 4.6, rad: 1.5, yaw: -0.18 },
    { dx: 6, dz: 15, len: 4.2, rad: 1.45, yaw: 0.35 },
    { dx: 22, dz: -2, len: 3.8, rad: 1.4, yaw: 1.4 },
  ];
  for (const c of carrots) {
    stampRoastedCarrot(g, pal, CX + c.dx, CZ + c.dz, c.len, c.rad, c.yaw);
  }

  // 3. Caramelized roasted shallots
  const shallots = [
    { dx: -10, dz: -14, rx: 2.3, ry: 2.1, rz: 2.0 },
    { dx: 18, dz: -13, rx: 2.2, ry: 2.0, rz: 1.9 },
    { dx: -19, dz: 10, rx: 2.4, ry: 2.1, rz: 2.0 },
    { dx: 11, dz: 14, rx: 2.2, ry: 2.0, rz: 2.0 },
    { dx: 21, dz: 10, rx: 2.1, ry: 1.9, rz: 1.9 },
  ];
  for (const s of shallots) {
    stampRoastedShallot(g, pal, CX + s.dx, CZ + s.dz, s.rx, s.ry, s.rz);
  }

  // 4. Fresh rosemary sprigs nestled around the chicken and potatoes
  stampRosemarySprig(g, pal, CX - 20, 6.2, CZ - 8, 0.85, -0.52, 8, isLod1);
  stampRosemarySprig(g, pal, CX + 14, 6.2, CZ - 12, 0.78, 0.62, 8, isLod1);
  stampRosemarySprig(g, pal, CX - 18, 6.2, CZ + 11, 0.9, 0.42, 8, isLod1);
  stampRosemarySprig(g, pal, CX + 13, 6.2, CZ + 13, 0.82, -0.56, 7, isLod1);
  // One sprig tucked lightly atop the chicken flank in LOD0
  if (!isLod1) {
    stampRosemarySprig(g, pal, CX - 8, 16.2, CZ + 7, 0.94, 0.34, 7, false);
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const pal = {
    // Grooved walnut carving platter, roast jus & brass corner pins
    walnutDark: paint('timber', 0x452b18),
    walnutMid: paint('timber', 0x633f24),
    walnutWarm: paint('timber', 0x784e2d),
    walnutRim: paint('timber', 0x54341d),
    roastJus: paint('glaze', 0x4d1d0c),
    brassMid: paint('metal', 0xc99c42),
    brassBright: paint('metal', 0xebd07c),

    // Honey-golden crispy roast chicken skin, bone tips & butcher's twine
    skinGolden: paint('glaze', 0xd6842c),
    skinHoney: paint('glaze', 0xe8a443),
    skinAmber: paint('glaze', 0xb85f1c),
    skinMahogany: paint('glaze', 0x873b10),
    skinDeep: paint('glaze', 0x6e2e0d),
    pepperSpeck: paint('ashlar', 0x382012),
    boneIvory: paint('plaster', 0xe8dac0),
    boneTip: paint('plaster', 0xd1be9d),
    twineLight: paint('silk', 0xeadcc0),
    twineDark: paint('silk', 0xc4b08b),

    // Halved roasted lemon
    lemonRind: paint('glaze', 0xe3b82b),
    lemonBright: paint('glaze', 0xf5d44c),
    lemonPith: paint('plaster', 0xf7eed4),
    lemonFlesh: paint('glaze', 0xf2cf4e),
    lemonChar: paint('ashlar', 0x8a5216),

    // Roasted baby potatoes
    potatoSkin: paint('plaster', 0xb57c3a),
    potatoGold: paint('plaster', 0xd49b4e),
    potatoChar: paint('glaze', 0x7d491a),
    potatoFlesh: paint('plaster', 0xf2e0a8),

    // Glazed carrots
    carrotGlazed: paint('glaze', 0xd96820),
    carrotBright: paint('glaze', 0xeb8634),
    carrotChar: paint('glaze', 0x8f3810),

    // Roasted shallots
    shallotSkin: paint('plaster', 0x8f4c3d),
    shallotChar: paint('ashlar', 0x5c2b22),
    shallotHeart: paint('plaster', 0xe0c594),

    // Fresh rosemary sprigs
    rosemaryStem: paint('timber', 0x6b5638),
    rosemaryDeep: paint('silk', 0x265e2d),
    rosemaryMid: paint('silk', 0x3d8240),
    rosemaryBright: paint('silk', 0x5aa655),
  };

  // 1. Grooved walnut carving platter grounded at gy = 0 with juice trench & brass pins
  buildCarvingPlatter(g, pal);

  // 2. Whole plump honey-golden crispy-skin roast chicken with twine & roasted lemon
  buildRoastChicken(g, pal, isLod1);

  // 3. Roasted baby potatoes, glazed carrots, roasted shallots, and fresh rosemary sprigs
  buildPlatterGarnishes(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
