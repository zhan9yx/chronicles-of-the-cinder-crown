/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5r_brass_siphon_coffeepot.js
 * Phase 5 Wave P5A26 - c9_har_brass_siphon_coffeepot (黄铜虹吸咖啡壶 / Brass Siphon Coffeepot).
 * Hard-surface micro-voxel harvest-craft heirloom sculpted at VS = 0.006m:
 * ornate engraved brass pedestal and C-scroll stand grounded flat at y = 0 (metallic_forged),
 * miniature brass alcohol spirit burner with warm glowing wick (emissive_glow), dual lower
 * globe and upper tulip-funnel glass chambers hollowed via g.clear() (translucent_crystal)
 * filled with solid micro-voxel amber-espresso coffee and golden crema bloom, central and
 * arched brass siphon tubes, turned walnut-rosewood side handle, and a domed brass lid
 * with pressure-relief valve finial and draped tether chain.
 * Pure hard-surface sculpture: zero fluids, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_har_brass_siphon_coffeepot';
export const id = entryId;

const VS = 0.006;
const DIM_X = 64;
const DIM_Y = 86;
const DIM_Z = 52;

const CX = 28;
const CZ = 26;

const SIZE_M = Object.freeze([0.36, 0.50, 0.30]);

export const spec = Object.freeze({
  id: entryId,
  name: '黄铜虹吸咖啡壶',
  nameEn: 'Brass Siphon Coffeepot',
  category: 'small_prop',
  subCategory: 'harvest_craft_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'harvest_craft',
      'coffeepot',
      'brass_siphon',
      'tableware',
      'small_prop',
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
  category: 'harvest_craft_relic',
  subcategory: 'brass_siphon_coffeepot',
  functionalSlotType: 'brew_craft_vessel',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_brass_siphon_brew',
      kind: 'use',
      role: 'brew_siphon_coffee',
      actionId: 'inspect_or_brew_siphon',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.46 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.14, y: 0.25, z: 0.12 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.52 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_GLOW = 'emissive_glow';

const PAL = Object.freeze({
  // Engraved brass stand, burner, siphon tubes, and chained valve lid (metallic_forged)
  brassAbyss: 0x453112,
  brassDeep: 0x73521d,
  brassMid: 0xa87c2d,
  brassBright: 0xd4a644,
  brassHighlight: 0xf0cc6e,
  copperTube: 0xb86635,

  // Rubber waist gasket & dark iron accents (matte solid)
  gasketDark: 0x221f21,
  gasketEdge: 0x383336,

  // Turned rosewood/walnut handle (matte solid)
  woodDeep: 0x3b1c12,
  woodMid: 0x5c2c1b,
  woodWarm: 0x824228,
  woodSheen: 0xa65c3a,

  // Solid micro-voxel amber-espresso coffee & roasted grounds bloom (matte solid)
  coffeeAbyss: 0x2b1208,
  coffeeDark: 0x4a200d,
  coffeeAmber: 0x7d3b14,
  coffeeBright: 0xb05c1e,
  cremaGold: 0xd99642,
  cremaFoam: 0xedd095,

  // Blown borosilicate glass shells (translucent_crystal)
  glassClear: 0xcbe4f5,
  glassRim: 0xe6f4ff,
  glassTint: 0x9ec8e0,

  // Spirit burner wick & warm flame glow (emissive_glow)
  wickCream: 0xe8dfd0,
  flameBlue: 0x38bdf8,
  flameAmber: 0xf59e0b,
  flameCore: 0xfef3c7,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const rgb = (Number(colorHex) >>> 0) & 0xffffff;
  if (rgb === 0) return;
  g.set(ix, iy, iz, rgb, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function stampEllipsoid(g, cx, cy, cz, rx, ry, rz, colorEval, mat = MAT_SOLID) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const irx = 1 / Math.max(0.25, rx);
  const iry = 1 / Math.max(0.25, ry);
  const irz = 1 / Math.max(0.25, rz);
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) * iry;
    const dy2 = dy * dy;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) * irz;
      const dyz2 = dy2 + dz * dz;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) * irx;
        if (dx * dx + dyz2 <= 1) {
          const hex = typeof colorEval === 'function' ? colorEval(x, y, z) : colorEval;
          setV(g, x, y, z, hex, mat);
        }
      }
    }
  }
}

function carveEllipsoid(g, cx, cy, cz, rx, ry, rz) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const irx = 1 / Math.max(0.25, rx);
  const iry = 1 / Math.max(0.25, ry);
  const irz = 1 / Math.max(0.25, rz);
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) * iry;
    const dy2 = dy * dy;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) * irz;
      const dyz2 = dy2 + dz * dz;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) * irx;
        if (dx * dx + dyz2 <= 1) {
          clearV(g, x, y, z);
        }
      }
    }
  }
}

/**
 * Builds the ornate engraved brass base plinth grounded flat at y = 0, four bun
 * feet, sweeping C-scroll support column on -X, and dual brass collar rings.
 */
function buildBrassStand(g, brassPaint, isLod1) {
  // Strictly flat grounded scalloped brass base disc & 4 bun feet at y = 0..4
  const plinthTiers = [
    { y: 0, r: 15.8, scallop: 0.04, groove: false },
    { y: 1, r: 15.4, scallop: 0.04, groove: false },
    { y: 2, r: 14.2, scallop: 0.02, groove: true },
    { y: 3, r: 13.6, scallop: 0.0, groove: false },
    { y: 4, r: 11.8, scallop: 0.0, groove: false },
  ];

  for (const tier of plinthTiers) {
    const span = Math.ceil(tier.r * 1.08) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const a = Math.atan2(dz, dx);
        const er = tier.r * (1 + tier.scallop * Math.cos(8 * a));
        const d = Math.hypot(dx, dz);
        if (d > er) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isEdge = d > er - 1.4;
        let col = brassPaint(px, tier.y, pz);
        if (tier.groove && isEdge) {
          col = PAL.brassAbyss;
        } else if (isEdge && (tier.y === 1 || tier.y === 3)) {
          col = PAL.brassBright;
        }
        setV(g, px, tier.y, pz, col, MAT_FORGED);
      }
    }
  }

  // Four scrolled brass bun feet anchored at y = 0
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const fx = CX + Math.cos(a) * 14.2;
    const fz = CZ + Math.sin(a) * 14.2;
    stampEllipsoid(g, fx, 0.8, fz, 2.3, 1.1, 2.3, PAL.brassDeep, MAT_FORGED);
    setV(g, fx, 0, fz, PAL.brassAbyss, MAT_FORGED);
  }

  // Fine embossed pearl beading around the plinth rim (LOD0 only)
  if (!isLod1) {
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2;
      const bx = CX + Math.cos(a) * 13.8;
      const bz = CZ + Math.sin(a) * 13.8;
      setV(g, bx, 4, bz, i % 2 === 0 ? PAL.brassHighlight : PAL.brassBright, MAT_FORGED);
    }
  }

  // Sweeping C-scroll cast-brass vertical stand spine on the -X side (y = 3..64)
  strand(
    g,
    [
      [CX - 12.5, 3, CZ],
      [CX - 15.8, 12, CZ],
      [CX - 17.5, 26, CZ],
      [CX - 16.5, 41, CZ],
      [CX - 14.5, 54, CZ],
      [CX - 15.8, 63, CZ],
    ],
    PAL.brassMid,
    1.55,
    MAT_FORGED
  );

  // Decorative brass scroll volutes bracing the stand spine
  strand(
    g,
    [
      [CX - 10.0, 4, CZ],
      [CX - 13.5, 8, CZ],
      [CX - 15.0, 14, CZ],
    ],
    PAL.brassBright,
    0.85,
    MAT_FORGED
  );
  strand(
    g,
    [
      [CX - 15.8, 63, CZ],
      [CX - 18.2, 65, CZ],
      [CX - 17.2, 68, CZ],
      [CX - 14.5, 67, CZ],
    ],
    PAL.brassHighlight,
    0.75,
    MAT_FORGED
  );

  // Lower brass cradle ring holding the bottom glass bulb above the burner (y = 21..22)
  const lowerRingSteps = isLod1 ? 36 : 56;
  for (let i = 0; i < lowerRingSteps; i += 1) {
    const a = (i / lowerRingSteps) * Math.PI * 2;
    const rx = CX + Math.cos(a) * 10.6;
    const rz = CZ + Math.sin(a) * 10.6;
    setV(g, rx, 21, rz, PAL.brassDeep, MAT_FORGED);
    setV(g, rx, 22, rz, PAL.brassBright, MAT_FORGED);
  }
  // Horizontal brace arm linking the spine to the lower cradle ring
  strand(
    g,
    [
      [CX - 17.0, 22, CZ],
      [CX - 10.6, 22, CZ],
    ],
    PAL.brassMid,
    1.0,
    MAT_FORGED
  );

  // Upper brass waist clamp collar at y = 41..43 & horizontal arm from spine
  strand(
    g,
    [
      [CX - 16.5, 42, CZ],
      [CX - 6.8, 42, CZ],
    ],
    PAL.brassMid,
    1.15,
    MAT_FORGED
  );
  if (!isLod1) {
    // Knurled brass thumb-screw knob on the waist clamp arm
    stampEllipsoid(g, CX - 12.0, 42, CZ + 2.2, 1.2, 1.2, 1.2, PAL.brassHighlight, MAT_FORGED);
  }
}

/**
 * Builds the miniature brass alcohol spirit burner centered on the plinth with
 * a side fill-cap, knurled wick collar, cotton wick, and warm glowing flame tip.
 */
function buildSpiritBurner(g, brassPaint, isLod1) {
  // Squat turned-brass spirit reservoir (y = 4..11)
  for (let py = 4; py <= 11; py += 1) {
    const u = (py - 4) / 7;
    const r = 6.2 * Math.sin(0.28 + u * 2.45) + 1.4;
    const span = Math.ceil(r) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = d > r - 1.1 && py === 8 ? PAL.brassHighlight : brassPaint(CX + dx, py, CZ + dz);
        setV(g, CX + dx, py, CZ + dz, col, MAT_FORGED);
      }
    }
  }

  // Knurled wick nozzle collar (y = 12..13)
  stampEllipsoid(g, CX, 12.2, CZ, 2.5, 1.2, 2.5, PAL.brassBright, MAT_FORGED);
  // Small side alcohol fill-cap knob (+X/+Z)
  stampEllipsoid(g, CX + 5.2, 9.0, CZ + 2.5, 1.3, 1.1, 1.3, PAL.brassHighlight, MAT_FORGED);

  // Braided cotton wick & clean jewel-like glowing spirit flame tip (y = 13..17)
  setV(g, CX, 13, CZ, PAL.wickCream, MAT_SOLID);
  setV(g, CX, 14, CZ, PAL.flameBlue, MAT_GLOW);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    setV(g, CX + dx, 14, CZ + dz, PAL.flameBlue, MAT_GLOW);
    setV(g, CX + dx, 15, CZ + dz, PAL.flameAmber, MAT_GLOW);
  }
  setV(g, CX, 15, CZ, PAL.flameCore, MAT_GLOW);
  setV(g, CX, 16, CZ, PAL.flameAmber, MAT_GLOW);
  if (!isLod1) {
    setV(g, CX, 17, CZ, PAL.flameCore, MAT_GLOW);
  }
}

/**
 * Sculpts the lower glass globe and upper tulip-funnel glass chambers hollowed
 * via g.clear(), filled with solid micro-voxel amber-espresso coffee & crema,
 * plus the central & arched brass siphon tubes and rubber-brass waist gasket.
 */
function buildDualGlassChambersAndSiphon(g, brassPaint, isLod1) {
  // 1. Lower spherical glass globe (center y = 28.5, outer r = 10.2)
  const lowerCY = 28.5;
  stampEllipsoid(
    g,
    CX,
    lowerCY,
    CZ,
    10.2,
    9.8,
    10.2,
    (x, y, z) => {
      const edge = Math.hypot(x - CX, z - CZ);
      if (z > CZ + 6 && x < CX - 2) return PAL.glassRim;
      return edge > 8.2 ? PAL.glassClear : PAL.glassTint;
    },
    MAT_CRYSTAL
  );

  // Genuinely hollow the interior of the lower glass globe via g.clear()
  carveEllipsoid(g, CX, lowerCY, CZ, 8.6, 8.2, 8.6);

  // Fill lower half of the hollowed globe (y = 20..28) with solid micro-voxel amber coffee
  for (let py = 20; py <= 28; py += 1) {
    const dy = (py - lowerCY) / 8.5;
    const rMax = Math.sqrt(Math.max(0, 1 - dy * dy)) * 8.5;
    const span = Math.ceil(rMax);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rMax) continue;
        let col = PAL.coffeeDark;
        if (py <= 22) {
          col = PAL.coffeeAbyss;
        } else if (py === 28) {
          col = d > rMax - 1.5 ? PAL.cremaGold : PAL.coffeeBright;
        } else if (d > rMax - 1.8) {
          col = PAL.coffeeAmber;
        }
        setV(g, CX + dx, py, CZ + dz, col, MAT_SOLID);
      }
    }
  }

  // Narrow glass neck + dark rubber & brass waist gasket collar (y = 38..44)
  for (let py = 38; py <= 44; py += 1) {
    const isBrassBand = py === 40 || py === 42 || py === 43;
    const r = isBrassBand ? 6.6 : 5.8;
    const span = Math.ceil(r) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (isBrassBand) {
          const col = d > r - 1.2 ? PAL.brassHighlight : brassPaint(CX + dx, py, CZ + dz);
          setV(g, CX + dx, py, CZ + dz, col, MAT_FORGED);
        } else {
          setV(g, CX + dx, py, CZ + dz, d > r - 1.1 ? PAL.gasketEdge : PAL.gasketDark, MAT_SOLID);
        }
      }
    }
  }

  // 2. Upper tulip-funnel glass brewing chamber (y = 45..71)
  const funnelRadius = (y) => {
    const u = (y - 45) / 26;
    if (u < 0.35) {
      return 5.4 + 5.6 * Math.pow(u / 0.35, 0.85);
    }
    return 11.0 - 0.6 * Math.sin(((u - 0.35) / 0.65) * Math.PI * 0.7);
  };

  for (let py = 45; py <= 71; py += 1) {
    const rOut = funnelRadius(py);
    const rIn = Math.max(2.2, rOut - 1.5);
    const span = Math.ceil(rOut) + 2;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        // Subtle pouring lip spout at +X near top rim (y = 67..71)
        const spoutBoost = py >= 67 && dx > 0 && Math.abs(dz) <= 2.4 ? (py - 66) * 0.55 : 0;
        if (d <= rOut + spoutBoost) {
          const col = py >= 70 || (dz > 5 && dx < -1) ? PAL.glassRim : PAL.glassClear;
          setV(g, CX + dx, py, CZ + dz, col, MAT_CRYSTAL);
        }
        if (d < rIn && py >= 46 && py <= 71) {
          clearV(g, CX + dx, py, CZ + dz);
        }
      }
    }
  }

  // Fill lower-mid upper funnel (y = 47..59) with solid micro-voxel brewing amber coffee & crema dome
  for (let py = 47; py <= 59; py += 1) {
    const rFill = Math.max(2.0, funnelRadius(py) - 1.55);
    const span = Math.ceil(rFill);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rFill) continue;
        let col = PAL.coffeeAmber;
        if (py <= 49) {
          col = PAL.coffeeAbyss; // settled dark espresso grounds bed
        } else if (py === 59) {
          col = d < rFill * 0.55 ? PAL.cremaFoam : PAL.cremaGold; // frothy golden crema crown
        } else if (py === 58) {
          col = d > rFill - 1.6 ? PAL.cremaGold : PAL.coffeeBright;
        } else if (d > rFill - 1.5) {
          col = PAL.coffeeBright;
        }
        setV(g, CX + dx, py, CZ + dz, col, MAT_SOLID);
      }
    }
  }

  // Etched brass graduation markings on front +Z of upper glass funnel (LOD0 only)
  if (!isLod1) {
    for (const gyMark of [53, 58, 63, 67]) {
      const rFront = Math.round(funnelRadius(gyMark));
      const halfW = gyMark === 58 || gyMark === 67 ? 2 : 1;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        setV(g, CX + dx, gyMark, CZ + rFront, PAL.brassHighlight, MAT_FORGED);
      }
    }
  }

  // 3. Central vertical brass siphon pipe & curved copper-brass pressure-return tube
  // Internal central siphon stem (y = 21..48)
  strand(
    g,
    [
      [CX, 21, CZ],
      [CX, 48, CZ],
    ],
    PAL.copperTube,
    0.85,
    MAT_FORGED
  );
  // Perforated brass filter disc at y = 47
  stampEllipsoid(g, CX, 47.0, CZ, 3.8, 0.7, 3.8, PAL.brassBright, MAT_FORGED);

  // External curved copper-brass siphon pressure arc tube on the -Z/+X flank
  strand(
    g,
    [
      [CX + 5.5, 42, CZ - 3.5],
      [CX + 11.5, 47, CZ - 5.5],
      [CX + 13.5, 56, CZ - 5.0],
      [CX + 12.2, 65, CZ - 3.2],
      [CX + 8.5, 69, CZ - 1.5],
    ],
    PAL.copperTube,
    0.75,
    MAT_FORGED
  );
  // Brass compression nuts at tube fittings
  stampEllipsoid(g, CX + 6.5, 42.5, CZ - 3.8, 1.3, 1.3, 1.3, PAL.brassHighlight, MAT_FORGED);
  stampEllipsoid(g, CX + 9.2, 68.5, CZ - 1.8, 1.2, 1.2, 1.2, PAL.brassHighlight, MAT_FORGED);
}

/**
 * Sculpts the ergonomic turned rosewood-walnut side handle projecting from the
 * central brass waist collar toward +X, with brass ferrule and pommel end-cap.
 */
function buildWoodenHandle(g, woodPaint, isLod1) {
  // Brass ferrule socket projecting from waist collar (+X)
  strand(
    g,
    [
      [CX + 6.2, 42, CZ],
      [CX + 11.0, 42.5, CZ],
    ],
    PAL.brassBright,
    1.6,
    MAT_FORGED
  );

  // Turned rosewood/walnut curved handle body (x = 39..57)
  const handleSamples = [
    [CX + 11.2, 42.5, CZ, 1.5],
    [CX + 15.0, 43.2, CZ, 1.9],
    [CX + 19.5, 43.0, CZ, 2.2],
    [CX + 23.5, 41.8, CZ, 2.0],
    [CX + 26.8, 40.0, CZ, 1.7],
  ];
  for (let i = 0; i < handleSamples.length - 1; i += 1) {
    const a = handleSamples[i];
    const b = handleSamples[i + 1];
    const steps = 6;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const hx = a[0] + (b[0] - a[0]) * t;
      const hy = a[1] + (b[1] - a[1]) * t;
      const hz = a[2] + (b[2] - a[2]) * t;
      const hr = a[3] + (b[3] - a[3]) * t;
      stampEllipsoid(
        g,
        hx,
        hy,
        hz,
        hr,
        hr * 0.92,
        hr * 0.92,
        (x, y, z) => (y > hy + 0.8 ? PAL.woodSheen : woodPaint(x, y, z)),
        MAT_SOLID
      );
    }
  }

  // Brass pommel end-cap & hanging eye at handle tip
  stampEllipsoid(g, CX + 27.6, 39.5, CZ, 1.5, 1.5, 1.5, PAL.brassHighlight, MAT_FORGED);
  if (!isLod1) {
    setV(g, CX + 29.2, 39.2, CZ, PAL.brassBright, MAT_FORGED);
    setV(g, CX + 13.0, 42.8, CZ + 1.8, PAL.brassHighlight, MAT_FORGED);
  }
}

/**
 * Sculpts the domed brass pressure-valve lid crowning the upper glass funnel
 * and the draped brass tether chain linking the lid lug to the stand scroll.
 */
function buildChainedValveLid(g, brassPaint, isLod1) {
  // Stepped domed brass lid (y = 71..78)
  const lidTiers = [
    { y: 71, r: 11.4, rim: true },
    { y: 72, r: 10.6, rim: false },
    { y: 73, r: 9.4, rim: false },
    { y: 74, r: 8.0, rim: true },
    { y: 75, r: 6.4, rim: false },
    { y: 76, r: 4.8, rim: false },
    { y: 77, r: 3.2, rim: true },
  ];
  for (const tier of lidTiers) {
    const span = Math.ceil(tier.r) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > tier.r) continue;
        const isEdge = d > tier.r - 1.3;
        const col = tier.rim && isEdge ? PAL.brassHighlight : brassPaint(CX + dx, tier.y, CZ + dz);
        setV(g, CX + dx, tier.y, CZ + dz, col, MAT_FORGED);
      }
    }
  }

  // Miniature spring-loaded brass pressure-relief valve finial (y = 78..83)
  stampEllipsoid(g, CX, 78.5, CZ, 1.8, 1.2, 1.8, PAL.brassMid, MAT_FORGED);
  stampEllipsoid(g, CX, 80.5, CZ, 1.2, 1.0, 1.2, PAL.copperTube, MAT_FORGED);
  stampEllipsoid(g, CX, 82.2, CZ, 2.0, 1.1, 2.0, PAL.brassHighlight, MAT_FORGED);
  // Tiny weighted valve lever bar projecting sideways
  strand(
    g,
    [
      [CX - 3.5, 80.5, CZ],
      [CX + 4.0, 80.5, CZ],
    ],
    PAL.brassBright,
    0.45,
    MAT_FORGED
  );
  stampEllipsoid(g, CX + 4.4, 80.5, CZ, 1.0, 1.0, 1.0, PAL.brassHighlight, MAT_FORGED);

  // Draped catenary brass tether chain linking the lid lug (-X) to the stand top scroll hook
  const chainPts = [
    [CX - 11.2, 72.0, CZ],
    [CX - 13.5, 68.0, CZ + 0.5],
    [CX - 15.2, 65.5, CZ + 0.8],
    [CX - 16.5, 65.0, CZ + 0.5],
    [CX - 17.2, 66.8, CZ],
  ];
  strand(g, chainPts, PAL.brassBright, 0, MAT_FORGED);
  if (!isLod1) {
    // Individual gleaming chain link beads along the catenary drape (LOD0 only)
    for (let i = 1; i < chainPts.length - 1; i += 1) {
      const [lx, ly, lz] = chainPts[i];
      setV(g, lx, ly - 1, lz, PAL.brassHighlight, MAT_FORGED);
      setV(g, lx, ly, lz + 1, PAL.brassDeep, MAT_FORGED);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const brassPaint = paint('metal', PAL.brassMid);
  const woodPaint = paint('timber', PAL.woodMid);

  buildBrassStand(g, brassPaint, isLod1);
  buildSpiritBurner(g, brassPaint, isLod1);
  buildDualGlassChambersAndSiphon(g, brassPaint, isLod1);
  buildWoodenHandle(g, woodPaint, isLod1);
  buildChainedValveLid(g, brassPaint, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });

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
