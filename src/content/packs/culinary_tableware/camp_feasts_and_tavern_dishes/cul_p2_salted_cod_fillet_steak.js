/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_salted_cod_fillet_steak.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Coastal pan-roasted salted cod fillet steak: sea-blue glazed stoneware oval plate
 * grounded flat at gy = 0, sauteed dark-green spinach bed, thick flaky pearl-white
 * pan-roasted salted cod loin with crispy golden-seared top crust and layered side
 * flake grain, golden lemon-butter glaze pool, roasted baby potatoes, glossy black
 * olives, fresh lemon wedge, and coarse sea-salt crystals.
 */

import { grid, paint, lathe, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_salted_cod_fillet_steak';

export const spec = Object.freeze({
  id: entryId,
  name: '盐烤鳕鱼排',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 1, style: 'single_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plate', 'roast_platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.12, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.12, 0.26]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 56;
const GRID_H = 24;
const GRID_D = 44;
const CX = 28;
const CZ = 22;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the flat solid grounded sea-blue glazed coastal stoneware oval gratin platter
 * (gy = 0..11, bufMinY = 0, full-footprint solid base disc gy = 0..9 with zero undercut
 * or hollow center cavity so the platter sits flush on y = 0 and casts a solid shadow).
 */
function buildCoastalStonewarePlate(g, pal) {
  // Full-footprint solid grounded stoneware base at gy = 0..1 (no hollow cavity or overhang gap)
  for (let y = 0; y <= 1; y += 1) {
    const rx = 25.8;
    const rz = 19.1;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const col =
          d > 0.91
            ? pal.seaBlueDeep(x, y, z)
            : y === 0
              ? pal.clayFoot(x, y, z)
              : pal.seaBlueDeep(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }

  // Thick solid oval stoneware platter body and pale sea-mist well floor (gy = 2..9)
  for (let y = 2; y <= 9; y += 1) {
    const t = (y - 2) / 7;
    const rx = 25.9 + t * 0.2;
    const rz = 19.2 + t * 0.15;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isSpeck = y === 9 && hash2D(x, z, 13) > 0.93;
        const col = isSpeck
          ? pal.seaBlueMid(x, y, z)
          : d > 0.90
            ? (y <= 4 ? pal.seaBlueDeep(x, y, z) : pal.seaBlueMid(x, y, z))
            : d > 0.80
              ? pal.seaMistRim(x, y, z)
              : pal.seaMistFloor(x, y, z);
        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // Thickened oval stoneware rim dipped in rich coastal sea-blue glaze (gy = 10..11)
  for (let y = 10; y <= 11; y += 1) {
    const t = y - 10;
    const rOutX = 26.2 + t * 0.2;
    const rOutZ = 19.4 + t * 0.2;
    const rInX = 20.6 + t * 3.0;
    const rInZ = 14.8 + t * 2.4;

    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const dOut = Math.hypot(dx / rOutX, dz / rOutZ);
        const dIn = Math.hypot(dx / rInX, dz / rInZ);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isOuterRim = y === 11 && dOut > 0.92;
        const isBlueBand = y >= 11 || dOut > 0.88;
        let col;
        if (isOuterRim) {
          col = pal.seaBlueDeep(x, y, z);
        } else if (isBlueBand) {
          col = hash2D(x, z, 29) > 0.72 ? pal.seaBlueLight(x, y, z) : pal.seaBlueMid(x, y, z);
        } else {
          col = pal.seaMistRim(x, y, z);
        }
        g.set(x, y, z, col, 'glaze');
      }
    }
  }
}

/**
 * Coats the open plate floor with a glossy golden lemon-butter glaze pool
 * and builds a wilted bed of sauteed dark-green spinach beneath the cod fillet.
 */
function buildLemonButterAndSpinach(g, pal, isLod1) {
  // 1. Golden lemon-butter glaze pool across the center of the plate floor (gy = 10)
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -16; dx <= 15; dx += 1) {
      const d = Math.hypot((dx + 1) / 14.5, (dz - 0.5) / 10.2);
      const ripple = 0.14 * Math.sin(dx * 0.55 - dz * 0.68);
      if (d + ripple > 1.0) continue;
      if (Math.hypot(dx / 20.0, dz / 14.2) > 1.0) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const isHighlight = hash2D(x, z, 37) > 0.78;
      const col = isHighlight
        ? pal.butterGloss(x, 10, z)
        : d > 0.76
          ? pal.butterAmber(x, 10, z)
          : pal.butterGold(x, 10, z);
      g.set(x, 10, z, col, 'glaze');
    }
  }

  // 2. Sauteed dark-green spinach leaf bed under and around the cod fillet (gy = 10..12)
  const sx = CX - 4;
  const sz = CZ + 1;
  for (let dz = -9; dz <= 9; dz += 1) {
    for (let dx = -13; dx <= 11; dx += 1) {
      const d = Math.hypot(dx / 12.2, dz / 8.4);
      const leafLobe = 0.18 * Math.sin(Math.atan2(dz, dx) * 5 + 0.5);
      if (d + leafLobe > 1.0) continue;

      const x = sx + dx;
      const z = sz + dz;
      if (Math.hypot((x - CX) / 19.8, (z - CZ) / 14.0) > 1.0) continue;

      const fold = Math.sin(dx * 0.8 + dz * 0.9);
      const topY = d < 0.65 && fold > 0.15 ? 12 : 11;
      for (let y = 10; y <= topY; y += 1) {
        const isOilGloss = y === topY && fold > 0.55;
        let col = pal.spinachMid(x, y, z);
        if (fold < -0.45) col = pal.spinachDark(x, y, z);
        else if (isOilGloss) col = pal.spinachBright(x, y, z);
        g.set(x, y, z, col, isOilGloss ? 'glaze' : 1);
      }
    }
  }

  // Micro herb specks floating in the lemon-butter glaze pool (LOD0 only)
  if (!isLod1) {
    for (let dz = -9; dz <= 9; dz += 2) {
      for (let dx = -14; dx <= 13; dx += 2) {
        const x = CX + dx;
        const z = CZ + dz;
        if (g.isSolid(x, 11, z) || !g.isSolid(x, 10, z)) continue;
        if (hash2D(x, z, 67) > 0.86) {
          g.set(x, 10, z, pal.herbBright(x, 10, z));
        }
      }
    }
  }
}

/**
 * Sculpts the thick flaky pearl-white pan-roasted salted cod fillet with
 * crispy golden-seared top crust, layered side flake grain, and coarse
 * sea-salt crystals (LOD0).
 */
function buildSaltedCodFillet(g, pal, isLod1) {
  const fx = CX - 3.5;
  const fz = CZ - 1.0;
  const cosA = Math.cos(-0.18);
  const sinA = Math.sin(-0.18);

  for (let z = CZ - 10; z <= CZ + 9; z += 1) {
    for (let x = CX - 16; x <= CX + 10; x += 1) {
      const dx = x - fx;
      const dz = z - fz;
      const u = dx * cosA - dz * sinA; // along loin length (-9.5 .. +9.5)
      const v = dx * sinA + dz * cosA; // across loin width

      // Natural cod loin profile: thick broad head-end (-u), gently tapering tail (+u)
      const uNorm = u / 9.8;
      if (Math.abs(uNorm) > 1.0) continue;
      const halfW = (5.4 - 1.25 * uNorm) * Math.sqrt(Math.max(0, 1.0 - Math.pow(uNorm, 4)));
      if (Math.abs(v) > halfW) continue;

      const edgeRatio = Math.max(Math.abs(uNorm), Math.abs(v) / Math.max(0.5, halfW));
      const dome = Math.max(0, 1.0 - edgeRatio * edgeRatio);
      // Thick loin cut: gy = 11..16 (peaking at gy = 17 on the thick shoulder)
      const shoulderBoost = uNorm < 0 ? 0.65 * (-uNorm) : 0;
      const topY = Math.min(17, Math.round(14.4 + 2.15 * Math.sqrt(dome) + shoulderBoost));

      // Diagonal myomere flake seam phase along the fillet
      const flakePhase = (((u * 0.72 + v * 0.28) % 2.8) + 2.8) % 2.8;
      const isFlakeSeam = flakePhase < 0.45;

      for (let y = 11; y <= topY; y += 1) {
        const isTopCrust = y === topY;
        const isSubCrust = y === topY - 1 && edgeRatio > 0.72;

        let col;
        let mat = 1;
        if (isTopCrust) {
          // Crispy golden-seared pan crust with blistered brown highlights
          const searNoise = Math.sin(u * 0.85 - v * 0.65);
          if (edgeRatio > 0.76) {
            col = pal.crustDeep(x, y, z);
          } else if (searNoise > 0.45) {
            col = pal.crustCrisp(x, y, z);
            if (hash2D(x, z, 43) > 0.62) mat = 'glaze';
          } else if (searNoise < -0.42) {
            col = pal.crustBrown(x, y, z);
          } else {
            col = pal.crustGold(x, y, z);
          }
        } else if (isSubCrust) {
          col = pal.crustGold(x, y, z);
        } else {
          // Flaky pearl-white cod flesh showing layered side grain
          if (isFlakeSeam) {
            col = pal.codFlakeShadow(x, y, z);
          } else if ((y + Math.floor(u * 0.5)) % 2 === 0) {
            col = pal.codPearl(x, y, z);
          } else {
            col = pal.codIvory(x, y, z);
          }
        }

        g.set(x, y, z, col, mat);
      }

      // Coarse flaky sea-salt crystals & micro dill/herb specks on top crust (LOD0 only)
      if (!isLod1 && topY + 1 < GRID_H - 1 && edgeRatio < 0.84) {
        const h = hash2D(x, z, 91);
        if (h > 0.915) {
          g.set(x, topY + 1, z, pal.saltCrystal(x, topY + 1, z));
        } else if (h < 0.055) {
          g.set(x, topY + 1, z, pal.herbBright(x, topY + 1, z));
        }
      }
    }
  }

  // Fresh green herb sprig seated flush on the cod crust surface
  const placeOnCrust = (x, z, fn) => {
    for (let y = GRID_H - 2; y >= 11; y -= 1) {
      if (g.isSolid(x, y, z)) {
        g.set(x, y + 1, z, fn(x, y + 1, z));
        return;
      }
    }
  };
  for (const [hx, hz, fn] of [
    [CX - 6, CZ - 2, pal.herbDark],
    [CX - 5, CZ - 2, pal.herbDark],
    [CX - 4, CZ - 1, pal.herbDark],
    [CX - 3, CZ - 1, pal.herbDark],
    [CX - 2, CZ - 1, pal.herbDark],
    [CX - 1, CZ - 1, pal.herbDark],
    [CX, CZ - 1, pal.herbDark],
    [CX - 5, CZ - 1, pal.herbBright],
    [CX - 2, CZ - 2, pal.herbBright],
  ]) {
    placeOnCrust(hx, hz, fn);
  }
  if (!isLod1) {
    placeOnCrust(CX - 4, CZ - 2, pal.herbBright);
    placeOnCrust(CX - 1, CZ - 1, pal.saltCrystal);
  }
}

/**
 * Sculpts golden roasted baby potatoes, glossy black olives, and a fresh
 * lemon wedge arranged around the right and back-right of the plate.
 */
function buildSidesAndGarnish(g, pal, isLod1) {
  // 1. Three golden roasted baby potatoes (back-right & right rim well)
  const potatoes = [
    { x: CX + 11, z: CZ - 6, r0: 2.6, r1: 2.9, r2: 2.2, topY: 14, halved: true },
    { x: CX + 15, z: CZ - 1, r0: 2.5, r1: 2.8, r2: 2.1, topY: 14, halved: false },
    { x: CX + 6, z: CZ - 9, r0: 2.4, r1: 2.7, r2: 2.0, topY: 14, halved: true },
  ];

  for (const p of potatoes) {
    lathe(
      g,
      p.x,
      p.z,
      [
        [10, p.r0],
        [11, p.r1],
        [12, p.r1 - 0.25],
        [p.topY, p.r2],
      ],
      pal.potatoSkin
    );

    if (p.halved) {
      g.ellipsoid(p.x, p.topY, p.z, p.r2 - 0.25, 0.55, p.r2 - 0.25, pal.potatoFlesh);
      g.set(p.x + 1, p.topY, p.z - 1, pal.potatoCrisp(p.x + 1, p.topY, p.z - 1));
    } else {
      g.ellipsoid(p.x, p.topY + 0.4, p.z, p.r2 - 0.3, 0.65, p.r2 - 0.3, pal.potatoCrisp);
    }

    if (!isLod1) {
      g.set(p.x, p.topY + 1, p.z, pal.herbDark(p.x, p.topY + 1, p.z));
      g.set(p.x - 1, p.topY + 1, p.z + 1, pal.saltCrystal(p.x - 1, p.topY + 1, p.z + 1));
    }
  }

  // 2. Five glossy black Kalamata olives scattered around the cod and potatoes
  const olives = [
    { x: CX + 8, y: 11.5, z: CZ - 1, rx: 1.5, ry: 1.2, rz: 1.2 },
    { x: CX + 11, y: 11.5, z: CZ + 3, rx: 1.3, ry: 1.2, rz: 1.5 },
    { x: CX + 4, y: 11.5, z: CZ + 9, rx: 1.5, ry: 1.2, rz: 1.2 },
    { x: CX - 10, y: 11.8, z: CZ - 8, rx: 1.4, ry: 1.2, rz: 1.3 },
    { x: CX - 13, y: 11.6, z: CZ + 6, rx: 1.3, ry: 1.2, rz: 1.5 },
  ];
  for (const o of olives) {
    g.ellipsoid(o.x, o.y, o.z, o.rx, o.ry, o.rz, pal.oliveBlack, 'glaze');
    g.set(o.x, Math.round(o.y + 1), o.z, pal.oliveGloss(o.x, Math.round(o.y + 1), o.z), 'glaze');
  }

  // 3. Fresh curved yellow lemon wedge on the front-right of the plate
  const lx = CX + 11;
  const ly = 12.4;
  const lz = CZ + 7;
  const cosY = Math.cos(-0.62);
  const sinY = Math.sin(-0.62);
  for (let u = -3.8; u <= 3.8; u += 0.7) {
    const arcR = Math.sqrt(Math.max(0, 15.0 - u * u));
    for (let v = 0; v <= arcR; v += 0.75) {
      for (let h = -1.3; h <= 1.5; h += 0.8) {
        if (v < 0.8 && h > 0.7) continue;
        const wx = Math.round(lx + u * cosY - v * sinY);
        const wy = Math.round(ly + h + v * 0.22);
        const wz = Math.round(lz + u * sinY + v * cosY);
        if (wy < 10 || wy >= GRID_H - 1) continue;

        const distFromRind = arcR - v;
        if (distFromRind < 0.85) {
          g.set(wx, wy, wz, pal.lemonRind(wx, wy, wz));
        } else if (distFromRind < 1.55) {
          g.set(wx, wy, wz, pal.lemonPith(wx, wy, wz));
        } else {
          g.set(wx, wy, wz, pal.lemonPulp(wx, wy, wz), 'glaze');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const pal = {
    clayFoot: paint('ashlar', 0x6b5c4d),
    seaMistFloor: paint('glaze', 0xe6eff2),
    seaMistRim: paint('glaze', 0xc9dce3),
    seaBlueMid: paint('glaze', 0x2f6d8c),
    seaBlueDeep: paint('glaze', 0x1d4d69),
    seaBlueLight: paint('glaze', 0x5293b3),

    butterGold: paint('glaze', 0xebd059),
    butterGloss: paint('glaze', 0xfce688),
    butterAmber: paint('glaze', 0xd6a631),

    spinachDark: paint('silk', 0x1a4720),
    spinachMid: paint('silk', 0x2b692f),
    spinachBright: paint('glaze', 0x428c3e),

    codPearl: paint('silk', 0xf7f4eb),
    codIvory: paint('silk', 0xebe5d5),
    codFlakeShadow: paint('plaster', 0xcfc7b4),
    crustGold: paint('plaster', 0xd99636),
    crustCrisp: paint('plaster', 0xf0be59),
    crustBrown: paint('plaster', 0xb36d1c),
    crustDeep: paint('ashlar', 0x874a10),

    potatoSkin: paint('plaster', 0xc48636),
    potatoCrisp: paint('plaster', 0x9c601e),
    potatoFlesh: paint('silk', 0xf2dc94),

    oliveBlack: paint('glaze', 0x221a29),
    oliveGloss: paint('glaze', 0x574863),

    lemonRind: paint('plaster', 0xf2cf29),
    lemonPith: paint('silk', 0xf7f3e4),
    lemonPulp: paint('glaze', 0xfae878),

    herbDark: paint('silk', 0x245e22),
    herbBright: paint('silk', 0x52b846),
    saltCrystal: paint('plaster', 0xfcfbf7),
  };

  // 1. Flat grounded sea-blue glazed stoneware oval plate (gy = 0)
  buildCoastalStonewarePlate(g, pal);

  // 2. Golden lemon-butter glaze pool & sauteed spinach bed
  buildLemonButterAndSpinach(g, pal, isLod1);

  // 3. Thick flaky pearl-white salted cod fillet with crispy golden crust
  buildSaltedCodFillet(g, pal, isLod1);

  // 4. Roasted baby potatoes, glossy black olives & fresh lemon wedge
  buildSidesAndGarnish(g, pal, isLod1);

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
