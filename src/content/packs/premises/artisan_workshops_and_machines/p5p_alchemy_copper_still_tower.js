/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5p_alchemy_copper_still_tower.js
 * Phase 5 Wave P5A35 - c11_mch_alchemy_copper_still_tower (炼金红铜蒸馏塔 / Alchemy Copper Still Tower).
 * Hard-surface micro-voxel artisan workshop apparatus sculpted at VS = 0.025m (1/40m):
 * brick-and-stone furnace base grounded at y = 0 with a hollowed arched firebox and glowing ember bed
 * (emissive_glow), a riveted pot-bellied hammered red-copper alembic boiler with dome helmet and brass
 * pressure gauge (metallic_forged), a soaring swan-neck copper conduit feeding an open-frame helical
 * condenser coil tower with a steam valve wheel, and a side receiving flask with a translucent crystal
 * glass shell (translucent_crystal) enclosing solid amber elixir micro-voxels on an oak stool.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c11_mch_alchemy_copper_still_tower';
export const id = entryId;

const VS = 0.025; // 2.5cm per voxel
const DIM_X = 76;
const DIM_Y = 92;
const DIM_Z = 52;

const CZ = 26;

const SIZE_M = Object.freeze([1.75, 2.22, 1.05]);

export const spec = Object.freeze({
  id: entryId,
  name: '炼金红铜蒸馏塔',
  nameEn: 'Alchemy Copper Still Tower',
  category: 'furnishing',
  subCategory: 'alchemy_distillation_apparatus',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_machine',
      'alchemy_still',
      'copper_tower',
      'workshop_prop',
      'workstation',
      'furnishing',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_machine',
  subcategory: 'alchemy_copper_still_tower',
  functionalSlotType: 'alchemy_distillation_station',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_alchemy_still_operate',
      kind: 'work',
      role: 'distill_alchemical_elixir',
      actionId: 'operate_alchemy_still',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.12, y: 0, z: 0.92 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.12, y: 1.05, z: 0.34 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.12, y: 0, z: 0.98 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_GLOW = 'emissive_glow';
const MAT_CRYSTAL = 'translucent_crystal';

const PAL = Object.freeze({
  // Masonry furnace plinth & firebrick hearth
  stoneDark: 0x45484f,
  stoneMid: 0x626770,
  stoneLight: 0x808691,
  brickDark: 0x6e3628,
  brickMid: 0x8f4734,
  brickWarm: 0xa85842,
  mortarPale: 0x9e9586,

  // Firebox coals & glowing embers (emissive_glow)
  coalBlack: 0x24201e,
  emberDeep: 0xd94814,
  emberBright: 0xff7b1c,
  emberCore: 0xffc44d,

  // Hammered red-copper alembic, swan-neck & condenser coil (metallic_forged)
  copperDark: 0x7d3b22,
  copperMid: 0xb55d38,
  copperBright: 0xd97d4e,
  copperSpec: 0xf0a675,
  patinaHint: 0x5c8276,

  // Brass flanges, rivets, pressure gauge & iron frame (metallic_forged)
  brassMid: 0xc29842,
  brassSpec: 0xe8c46b,
  ironDark: 0x262a30,
  ironMid: 0x444c59,
  ironSpec: 0x758094,
  gaugeFace: 0xebe3cf,
  gaugeNeedle: 0x8c2323,

  // Oak condenser trestle & receiving flask stool
  oakDark: 0x4a3322,
  oakMid: 0x6b4b32,
  oakLight: 0x8a6444,

  // Receiving flask crystal shell & solid amber elixir core
  glassShell: 0xbde6f0,
  glassRim: 0xdff5fa,
  amberDeep: 0xb86614,
  amberMid: 0xe38b1e,
  amberGlow: 0xffbe3b,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * 1. Brick-and-stone masonry furnace base (cx = 21, cz = CZ, y = 0..23)
 * with hollowed arched firebox, iron grate, and glowing ember coal bed.
 */
function buildFurnaceBase(g, isLod1, stonePaint, brickPaint, ironPaint) {
  const fx = 21;

  // Stepped stone foundation plinth grounded at y = 0..3
  for (let y = 0; y <= 3; y += 1) {
    const rad = y <= 1 ? 13.4 : 12.6;
    const span = Math.ceil(rad);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;
        const col = y === 0 ? PAL.stoneDark : y === 3 ? PAL.stoneLight : stonePaint(fx + dx, y, CZ + dz);
        setV(g, fx + dx, y, CZ + dz, col, MAT_SOLID);
      }
    }
  }

  // Firebrick cylindrical/octagonal furnace body (y = 4..23)
  for (let y = 4; y <= 23; y += 1) {
    const rad = y === 23 ? 11.8 : 11.2;
    const span = Math.ceil(rad);
    const isMortarRow = !isLod1 && (y % 4 === 0);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        let col;
        if (y === 23) {
          col = PAL.stoneLight;
        } else if (isMortarRow && d > rad - 1.1) {
          col = PAL.mortarPale;
        } else {
          col = brickPaint(fx + dx, y, CZ + dz);
        }
        setV(g, fx + dx, y, CZ + dz, col, MAT_SOLID);
      }
    }
  }

  // Hollow out the front arched firebox hearth via g.clear() (y = 4..13, z = CZ + 3..CZ + 12)
  for (let y = 4; y <= 13; y += 1) {
    const archHalfW = y <= 9 ? 5 : Math.max(1, Math.round(5 - (y - 9) * 1.1));
    for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
      for (let z = CZ + 3; z <= CZ + 12; z += 1) {
        clearV(g, fx + dx, y, z);
      }
    }
  }

  // Glowing ember & charcoal bed resting inside the hollowed hearth (y = 4..7)
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let z = CZ + 3; z <= CZ + 10; z += 1) {
      const distC = Math.hypot(dx, z - (CZ + 6.5));
      if (distC > 4.6) continue;
      const hCoal = distC < 2.2 ? 6 : distC < 3.4 ? 5 : 4;
      for (let y = 4; y <= hCoal; y += 1) {
        const isCore = distC < 2.6 && y >= 5;
        const isEmber = ((dx + z + y) & 1) === 0 || isCore;
        if (isEmber) {
          const col = isCore ? PAL.emberCore : y >= 5 ? PAL.emberBright : PAL.emberDeep;
          setV(g, fx + dx, y, z, col, MAT_GLOW);
        } else {
          setV(g, fx + dx, y, z, PAL.coalBlack, MAT_SOLID);
        }
      }
    }
  }

  // Cast-iron arched firebox bezel & vertical draft grate bars (metallic_forged)
  for (let y = 4; y <= 14; y += 1) {
    const archHalfW = y <= 9 ? 6 : Math.max(1, Math.round(6 - (y - 9) * 1.1));
    setV(g, fx - archHalfW, y, CZ + 11, ironPaint(fx - archHalfW, y, CZ + 11), MAT_FORGED);
    setV(g, fx + archHalfW, y, CZ + 11, ironPaint(fx + archHalfW, y, CZ + 11), MAT_FORGED);
    if (y === 14) {
      for (let dx = -archHalfW; dx <= archHalfW; dx += 1) {
        setV(g, fx + dx, y, CZ + 11, PAL.ironSpec, MAT_FORGED);
      }
    }
  }
  // Vertical iron fire-grate bars across the hearth mouth
  for (const gx of [-3, 0, 3]) {
    for (let y = 4; y <= 10; y += 1) {
      setV(g, fx + gx, y, CZ + 11, PAL.ironDark, MAT_FORGED);
    }
  }

  // Two forged-iron tension hoops banding the brick furnace exterior (y = 16 and y = 21)
  for (const hy of [16, 21]) {
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 10.9 && d <= 11.75) {
          setV(g, fx + dx, hy, CZ + dz, ironPaint(fx + dx, hy, CZ + dz), MAT_FORGED);
        }
      }
    }
  }

  // Short rear-left brick exhaust chimney flue stub (x = 7..12, y = 14..32, z = CZ - 4..CZ + 2)
  for (let y = 14; y <= 32; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const isWall = Math.abs(dx) === 2 || Math.abs(dz) === 2 || y <= 16;
        if (!isWall) continue;
        setV(g, 9 + dx, y, CZ - 2 + dz, y === 32 ? PAL.ironDark : brickPaint(9 + dx, y, CZ - 2 + dz), y === 32 ? MAT_FORGED : MAT_SOLID);
      }
    }
  }
  // Connect flue stub cleanly into furnace rear-left wall
  for (let x = 11; x <= 14; x += 1) {
    for (let y = 15; y <= 20; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        setV(g, x, y, CZ - 2 + dz, brickPaint(x, y, CZ - 2 + dz), MAT_SOLID);
      }
    }
  }
}

/**
 * 2. Riveted pot-bellied red-copper alembic boiler (y = 23..56) with domed helmet and brass pressure gauge.
 */
function buildCopperAlembicBoiler(g, isLod1, copperPaint, brassPaint, ironPaint) {
  const fx = 21;

  for (let y = 23; y <= 56; y += 1) {
    let rad;
    if (y <= 34) {
      // Lower pot-belly swelling outward from furnace seat
      const t = (y - 23) / 11;
      rad = 9.5 + Math.sin(t * Math.PI * 0.55) * 3.1;
    } else if (y <= 43) {
      // Upper shoulder curving inward to flanged neck
      const t = (y - 34) / 9;
      rad = 12.5 - t * t * 5.2;
    } else if (y <= 46) {
      // Flanged bolted collar ring between kettle and alembic helmet
      rad = y === 45 ? 8.3 : 7.4;
    } else {
      // Domed alembic helmet tapering up into the swan-neck throat
      const t = (y - 46) / 10;
      rad = Math.max(2.6, 7.2 * Math.cos(t * Math.PI * 0.44));
    }

    const span = Math.ceil(rad + 0.5);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        // Hollow interior above y = 26 to save interior fill while keeping thick wall
        if (y > 25 && y < 54 && d < rad - 2.2) continue;

        let col;
        if (y === 45 && d > 7.1) {
          col = brassPaint(fx + dx, y, CZ + dz);
        } else if (y === 34 && d > rad - 1.1) {
          // Equatorial riveted copper seam band
          const ang = Math.atan2(dz, dx);
          const isRivet = !isLod1 && Math.abs(Math.sin(ang * 12)) > 0.88;
          col = isRivet ? PAL.brassSpec : PAL.copperDark;
        } else if (dz > 4 && dx > -2 && y > 28 && y < 44) {
          col = PAL.copperSpec;
        } else if (y === 24 && d > rad - 1.0) {
          col = PAL.patinaHint;
        } else {
          col = copperPaint(fx + dx, y, CZ + dz);
        }
        setV(g, fx + dx, y, CZ + dz, col, MAT_FORGED);
      }
    }
  }

  // Brass dial pressure gauge (压力表) mounted on a short stem at the alembic shoulder (x = 31..35, y = 44..50, z = CZ + 5)
  strand(
    g,
    [
      [28, 43, CZ + 4],
      [33, 45, CZ + 6],
    ],
    brassPaint,
    0.9,
    MAT_FORGED,
  );
  // Circular brass bezel facing +Z
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 2.55) continue;
      if (d >= 1.75) {
        setV(g, 33 + dx, 47 + dy, CZ + 6, brassPaint(33 + dx, 47 + dy, CZ + 6), MAT_FORGED);
        setV(g, 33 + dx, 47 + dy, CZ + 7, PAL.brassSpec, MAT_FORGED);
      } else {
        setV(g, 33 + dx, 47 + dy, CZ + 6, PAL.ironDark, MAT_FORGED);
        setV(g, 33 + dx, 47 + dy, CZ + 7, PAL.gaugeFace, MAT_SOLID);
      }
    }
  }
  // Red gauge needle on the ivory dial face
  setV(g, 33, 47, CZ + 7, PAL.gaugeNeedle, MAT_SOLID);
  setV(g, 34, 48, CZ + 7, PAL.gaugeNeedle, MAT_SOLID);
}

/**
 * 3. Soaring swan-neck copper conduit + open-frame helical condenser coil tower + steam valve wheel.
 */
function buildSwanNeckAndCondenserTower(g, isLod1, copperPaint, brassPaint, ironPaint, oakPaint) {
  const fx = 21;
  const cx = 48;

  // Soaring swan-neck copper conduit arching from (21, 56, CZ) up to (33, 86, CZ) and into (48, 66, CZ)
  const swanPts = [];
  const steps = 44;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    // Cubic Bezier curve for graceful tall alembic goose-neck
    const p0x = fx, p0y = 55;
    const p1x = fx + 1, p1y = 92;
    const p2x = cx - 3, p2y = 92;
    const p3x = cx, p3y = 64;
    const u = 1 - t;
    const bx = u * u * u * p0x + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x;
    const by = u * u * u * p0y + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y;
    swanPts.push([bx, by, CZ]);
  }
  for (let i = 0; i < swanPts.length; i += 1) {
    const [px, py, pz] = swanPts[i];
    const t = i / (swanPts.length - 1);
    const rad = 2.4 - t * 0.75;
    const span = Math.ceil(rad);
    const isFlange = i === 10 || i === 24 || i === 38;
    const effR = isFlange ? rad + 0.7 : rad;
    for (let dx = -span - 1; dx <= span + 1; dx += 1) {
      for (let dy = -span - 1; dy <= span + 1; dy += 1) {
        for (let dz = -span - 1; dz <= span + 1; dz += 1) {
          if (Math.hypot(dx, dy, dz) > effR) continue;
          const col = isFlange
            ? brassPaint(px + dx, py + dy, pz + dz)
            : dy > 1
              ? PAL.copperSpec
              : copperPaint(px + dx, py + dy, pz + dz);
          setV(g, px + dx, py + dy, pz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // Sturdy oak & iron 4-post trestle base supporting the condenser tower (y = 0..22)
  const legOffsets = [
    [-7, -7],
    [7, -7],
    [-7, 7],
    [7, 7],
  ];
  for (const [ox, oz] of legOffsets) {
    for (let y = 0; y <= 22; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const isFootIron = y <= 1 || y === 21;
          setV(
            g,
            cx + ox + dx,
            y,
            CZ + oz + dz,
            isFootIron ? ironPaint(cx + ox + dx, y, CZ + oz + dz) : oakPaint(cx + ox + dx, y, CZ + oz + dz),
            isFootIron ? MAT_FORGED : MAT_SOLID,
          );
        }
      }
    }
  }
  // Horizontal oak tie-beams & solid deck ring at y = 8 and y = 21..22
  for (const sy of [8, 21]) {
    for (let dx = -8; dx <= 8; dx += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        const isEdge = Math.abs(dx) >= 6 || Math.abs(dz) >= 6;
        if (sy === 8 && !isEdge) continue;
        if (sy === 21 && Math.hypot(dx, dz) > 9.4) continue;
        setV(g, cx + dx, sy, CZ + dz, oakPaint(cx + dx, sy, CZ + dz), MAT_SOLID);
        if (sy === 21) {
          setV(g, cx + dx, 22, CZ + dz, Math.hypot(dx, dz) > 8.1 ? PAL.ironMid : PAL.oakLight, Math.hypot(dx, dz) > 8.1 ? MAT_FORGED : MAT_SOLID);
        }
      }
    }
  }

  // Open-frame wrought-iron & brass condenser cage tower (y = 22..65, r = 8.4)
  for (const [ox, oz] of legOffsets) {
    for (let y = 22; y <= 65; y += 1) {
      setV(g, cx + ox, y, CZ + oz, ironPaint(cx + ox, y, CZ + oz), MAT_FORGED);
      setV(g, cx + ox + (ox > 0 ? -1 : 1), y, CZ + oz, PAL.ironDark, MAT_FORGED);
    }
  }
  // Four horizontal brass retaining rings framing the exposed copper spiral coil
  for (const ry of [23, 37, 51, 64]) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 7.7 && d <= 9.0) {
          setV(g, cx + dx, ry, CZ + dz, brassPaint(cx + dx, ry, CZ + dz), MAT_FORGED);
          setV(g, cx + dx, ry + 1, CZ + dz, PAL.brassSpec, MAT_FORGED);
        }
      }
    }
  }
  // Top manifold cap where the swan-neck enters the coil tower (y = 63..66)
  for (let y = 63; y <= 66; y += 1) {
    const rCap = y === 66 ? 3.5 : 5.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) > rCap) continue;
        setV(g, cx + dx, y, CZ + dz, y === 64 ? PAL.brassMid : copperPaint(cx + dx, y, CZ + dz), MAT_FORGED);
      }
    }
  }

  // Helical copper condensing coil (螺旋冷凝盘管): 5.5 full turns descending y = 63..24 inside the open cage
  const coilPts = [];
  const coilSamples = isLod1 ? 110 : 180;
  const turns = 5.5;
  for (let i = 0; i <= coilSamples; i += 1) {
    const t = i / coilSamples;
    const ang = t * turns * Math.PI * 2;
    const cy = 62.5 - t * 38.5;
    const rCoil = 5.6;
    coilPts.push([cx + Math.cos(ang) * rCoil, cy, CZ + Math.sin(ang) * rCoil]);
  }
  for (let i = 0; i < coilPts.length; i += 1) {
    const [px, py, pz] = coilPts[i];
    const col = pz > CZ ? PAL.copperBright : copperPaint(px, py, pz);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.hypot(dx, dy, dz) > 1.25) continue;
          setV(g, px + dx, py + dy, pz + dz, dy === 1 ? PAL.copperSpec : col, MAT_FORGED);
        }
      }
    }
  }
  // Connect top of coil to manifold center & bottom of coil to outflow drip spout
  strand(g, [[cx, 63, CZ], coilPts[0]], copperPaint, 1.1, MAT_FORGED);

  // Brass steam-release valve wheel mounted on the front of the upper condenser ring (y = 51, z = CZ + 10)
  strand(g, [[cx, 51, CZ + 8], [cx, 51, CZ + 11]], brassPaint, 0.7, MAT_FORGED);
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= 1.4 && d <= 2.4) {
        setV(g, cx + dx, 51 + dy, CZ + 11, PAL.brassSpec, MAT_FORGED);
      }
    }
  }
  setV(g, cx, 51, CZ + 11, PAL.ironDark, MAT_FORGED);
}

/**
 * 4. Side glass receiving flask on an oak stool (cx = 64, cz = CZ):
 * translucent_crystal glass shell enclosing a solid micro-voxel golden-amber elixir core,
 * fed by the copper drip spout from the condenser coil.
 */
function buildReceivingFlaskAndStool(g, copperPaint, brassPaint, ironPaint, oakPaint) {
  const rx = 64;

  // Copper outflow drip-pipe connecting condenser coil base to the receiving flask throat
  strand(
    g,
    [
      [53, 24, CZ],
      [59, 27, CZ],
      [rx, 29, CZ],
      [rx, 27, CZ],
    ],
    copperPaint,
    0.95,
    MAT_FORGED,
  );
  // Brass stopcock valve on the drip-pipe
  setV(g, 58, 28, CZ, PAL.brassSpec, MAT_FORGED);
  setV(g, 58, 29, CZ, PAL.brassMid, MAT_FORGED);
  setV(g, 57, 29, CZ, PAL.brassSpec, MAT_FORGED);
  setV(g, 59, 29, CZ, PAL.brassSpec, MAT_FORGED);

  // Low 4-legged oak receiving stool grounded at y = 0..14
  for (const [ox, oz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    for (let y = 0; y <= 13; y += 1) {
      setV(g, rx + ox, y, CZ + oz, y <= 1 ? PAL.oakDark : oakPaint(rx + ox, y, CZ + oz), MAT_SOLID);
      setV(g, rx + ox + (ox > 0 ? -1 : 1), y, CZ + oz, oakPaint(rx + ox, y, CZ + oz), MAT_SOLID);
    }
  }
  // Round oak stool top (y = 13..14) + iron flask cradle ring (y = 15..16)
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 6.2) {
        setV(g, rx + dx, 13, CZ + dz, PAL.oakDark, MAT_SOLID);
        setV(g, rx + dx, 14, CZ + dz, oakPaint(rx + dx, 14, CZ + dz), MAT_SOLID);
      }
      if (d >= 4.2 && d <= 5.4) {
        setV(g, rx + dx, 15, CZ + dz, ironPaint(rx + dx, 15, CZ + dz), MAT_FORGED);
      }
    }
  }

  // Spherical alchemical receiving flask centered at (rx, 20.5, CZ), outer radius 5.4
  // Outer translucent_crystal glass shell + solid micro-voxel amber elixir inside (y = 16..21)
  const fy = 20.5;
  const rOut = 5.4;
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dy, dz);
        if (d > rOut) continue;
        const py = Math.round(fy + dy);
        if (py < 15) continue;

        if (d >= rOut - 1.15) {
          // Outer translucent crystal glass shell
          const col = dy > 2 ? PAL.glassRim : PAL.glassShell;
          setV(g, rx + dx, py, CZ + dz, col, MAT_CRYSTAL);
        } else if (py <= 21) {
          // Solid micro-voxel golden-amber elixir filling the lower half of the flask
          const isGlowHeart = py >= 19 && d < 2.3;
          const col = isGlowHeart ? PAL.amberGlow : py <= 17 ? PAL.amberDeep : PAL.amberMid;
          setV(g, rx + dx, py, CZ + dz, col, isGlowHeart ? MAT_GLOW : MAT_SOLID);
        }
      }
    }
  }

  // Flared translucent crystal flask neck (y = 25..29)
  for (let y = 25; y <= 29; y += 1) {
    const rNeck = y === 29 ? 2.8 : 2.2;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= rNeck - 1.0 && d <= rNeck) {
          setV(g, rx + dx, y, CZ + dz, y === 29 ? PAL.glassRim : PAL.glassShell, MAT_CRYSTAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const stonePaint = paint('ashlar', PAL.stoneMid);
  const brickPaint = paint('ashlar', PAL.brickMid);
  const copperPaint = paint('metal', PAL.copperMid);
  const brassPaint = paint('metal', PAL.brassMid);
  const ironPaint = paint('metal', PAL.ironMid);
  const oakPaint = paint('timber', PAL.oakMid);

  buildFurnaceBase(g, isLod1, stonePaint, brickPaint, ironPaint);
  buildCopperAlembicBoiler(g, isLod1, copperPaint, brassPaint, ironPaint);
  buildSwanNeckAndCondenserTower(g, isLod1, copperPaint, brassPaint, ironPaint, oakPaint);
  buildReceivingFlaskAndStool(g, copperPaint, brassPaint, ironPaint, oakPaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
