/**
 * @file src/content/packs/buildings_rural/regional_bridges_waterways_and_dams/inf_rivervale_stone_millweir_sluice.js
 * Rivervale Stone Millweir & Twin Sluice Bridge (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 4.40m H x 5.20m D -> 136 x 88 x 104 vox):
 * - DRY sunken riverstone overflow spillway chute & stepped weir apron (ZERO static water!)
 * - Battered fieldstone embankments with mossy meadow verges, stone approach ramps & wildflower tufts
 * - Twin barrel-vaulted ashlar mill-dam arches divided by a pointed upstream cutwater pier
 * - Wide unobstructed timber footbridge deck (1.80m clear!) with oak-and-iron parapet railings
 * - Twin iron rack-and-pinion oak sluice gates (one raised, one partially lowered) with spoked
 *   brass-bushed gears, handwheels, ratchet frames & pitched terracotta weather-hoods
 * - Spare stacked oak stop-logs, iron depth-gauge staff, and amber bollard lanterns (`emissive_rune`)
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
  drawBollardLantern,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishInfraHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './infra_helpers.js';

export const entryId = 'inf_rivervale_stone_millweir_sluice';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'alluvial';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear walkable footbridge deck!

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'foliage',
  'soil',
  'sand',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'channel_millweir_upper_spillway',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.35, z: -1.65 }),
    rimY: 0.9,
    capacityLiters: 960,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'channel_millweir_lower_apron',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.25, z: 1.7 }),
    rimY: 0.85,
    capacityLiters: 1120,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

function drawSpokedHandwheel(g, cx, cy, zPos, radius, ironFn, brassFn) {
  // Vertical handwheel mounted along X-Y plane at zPos (2-vox thick Z for LOD1!)
  const ir = Math.ceil(radius);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d >= radius - 1.3 && d <= radius + 0.5) {
        fillBox(g, cx + dx, cy + dy, zPos, cx + dx, cy + dy, zPos + 1, ironFn, 'iron');
      }
    }
  }
  for (let i = 0; i < 4; i += 1) {
    const a = i * (Math.PI * 0.5);
    drawBeam6(
      g,
      cx,
      cy,
      zPos,
      cx + Math.round(Math.cos(a) * (radius - 1)),
      cy + Math.round(Math.sin(a) * (radius - 1)),
      zPos,
      ironFn,
      'iron',
      0,
      0,
      1
    );
  }
  fillBox(g, cx - 1, cy - 1, zPos - 1, cx + 1, cy + 1, zPos + 2, brassFn, 'brass');
}

function drawSluiceGateAssembly(
  g,
  gateCx,
  gateZ,
  liftOffset,
  oakFn,
  oakDarkFn,
  endgrainFn,
  ironFn,
  forgedFn,
  brassFn,
  tileFn
) {
  const halfW = 11; // 23 vox gate leaf spanning recessed masonry grooves
  const gateBot = 4 + liftOffset;
  const gateTop = gateBot + 22;
  const gantryTop = 80; // hood ridge reaches 87 (4.40m)!

  // Heavy oak & iron gantry posts rising from pier cheeks up to cross-head
  for (const side of [-1, 1]) {
    const px = gateCx + side * 13;
    fillBox(g, px - 1, 4, gateZ - 2, px + 2, gantryTop - 2, gateZ + 2, oakDarkFn, 'timber');
    // Iron channel guide strips anchoring vertical gate track
    fillBox(g, px + (side > 0 ? -2 : 2), 4, gateZ - 1, px + (side > 0 ? -2 : 2), 46, gateZ + 1, forgedFn, 'forged_metal');
    // Knee brace joining gantry post cleanly into upper cross-head
    drawBeam6(g, px, gantryTop - 12, gateZ - 1, px - side * 5, gantryTop - 5, gateZ - 1, oakDarkFn, 'timber', 1, 1, 2);
  }

  // Oak sluice gate leaf with plank seams and horizontal iron strap bands
  fillBox(g, gateCx - halfW, gateBot, gateZ - 1, gateCx + halfW, gateTop, gateZ + 1, oakFn, 'timber');
  for (const bandY of [gateBot + 2, gateBot + 10, gateBot + 18, gateTop]) {
    fillBox(g, gateCx - halfW, bandY, gateZ - 2, gateCx + halfW, bandY + 1, gateZ + 2, forgedFn, 'forged_metal');
    for (let bx = gateCx - halfW + 2; bx <= gateCx + halfW - 2; bx += 5) {
      fillBox(g, bx, bandY, gateZ - 2, bx + 1, bandY + 1, gateZ - 2, brassFn, 'brass');
    }
  }
  // Vertical plank end-caps on top rail
  for (let px = gateCx - halfW; px <= gateCx + halfW; px += 4) {
    fillBox(g, px, gateTop, gateZ - 1, px + 1, gateTop, gateZ + 1, endgrainFn, 'endgrain');
  }

  // Twin vertical iron rack bars running continuously from gate top through winch cross-head
  for (const rOff of [-5, 5]) {
    const rx = gateCx + rOff;
    const rackTop = Math.min(82, gateTop + 42);
    fillBox(g, rx - 1, gateTop, gateZ - 1, rx + 1, rackTop, gateZ + 1, forgedFn, 'forged_metal');
    // Distinct rack gear teeth along outer edge for unmistakable silhouette
    for (let ty = gateTop + 3; ty <= rackTop - 2; ty += 3) {
      fillBox(g, rx - 1, ty, gateZ - 2, rx + 1, ty + 1, gateZ - 2, ironFn, 'iron');
    }
    // Pinion gear hub at winch level
    fillCylinder(g, rx, gateZ - 2, 68, 72, 3.0, brassFn, 'brass');
    fillBox(g, rx - 2, 67, gateZ - 3, rx + 2, 73, gateZ - 2, ironFn, 'iron');
  }

  // Cross-head oak beam housing horizontal steel pinion drive shaft
  fillBox(g, gateCx - 16, gantryTop - 6, gateZ - 3, gateCx + 16, gantryTop - 2, gateZ + 3, oakDarkFn, 'timber');
  fillBox(g, gateCx - 16, gantryTop - 5, gateZ - 4, gateCx + 16, gantryTop - 3, gateZ - 3, ironFn, 'iron');
  // Continuous iron pinion axle spanning left-to-right handwheel
  fillBox(g, gateCx - 18, 69, gateZ - 3, gateCx + 18, 71, gateZ - 1, forgedFn, 'forged_metal');
  drawSpokedHandwheel(g, gateCx + 18, 70, gateZ - 5, 5.2, ironFn, brassFn);

  // Ratchet lock pawl & brass crank guard beside left rack
  fillBox(g, gateCx - 11, 71, gateZ - 4, gateCx - 7, 74, gateZ - 2, brassFn, 'brass');

  // Pitched terracotta-tiled sluice-house weather hood crowning the gantry frame
  const hoodBaseY = gantryTop - 1;
  for (let dz = -6; dz <= 6; dz += 1) {
    const step = 6 - Math.abs(dz);
    const ry = hoodBaseY + Math.floor(step * 1.15);
    fillBox(g, gateCx - 18, ry, gateZ + dz, gateCx + 18, ry + 1, gateZ + dz, tileFn, 'tile');
    // Solid gable bargeboards filling beneath sloped hood edges
    if (Math.abs(dz) <= 5) {
      fillBox(g, gateCx - 16, hoodBaseY, gateZ + dz, gateCx - 15, ry, gateZ + dz, oakDarkFn, 'timber');
      fillBox(g, gateCx + 15, hoodBaseY, gateZ + dz, gateCx + 16, ry, gateZ + dz, oakDarkFn, 'timber');
    }
  }
  // Ridge tile cap reaching exact y = 87 on main hood
  fillBox(g, gateCx - 19, 86, gateZ - 1, gateCx + 19, 87, gateZ + 1, (x, y, z) => shadeColorHex(tileFn(x, y, z), 0.85), 'tile');
}

function buildGrid() {
  // Occupied target bounds: X = 4..139 (136 = 6.80m), Y = 0..87 (88 = 4.40m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(144, 96, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 107;
  const cx = 72;
  const cz = 56;

  // Cause-driven rivervale masonry, timber, and meadow painters
  const bedStoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6f7370,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x4b4e4c,
    variation: 0.11,
    seed: 1201,
  });
  const wallStoneXY = (x, y, z) => {
    const damp = y <= 14 ? 0.84 : y <= 22 ? 0.93 : 1.0;
    return shadeColorHex(dressedBlockColor(x, y, z, {
      baseHex: 0x8d8d84,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x575750,
      variation: 0.1,
      seed: 1213,
    }), damp);
  };
  const wallStoneZY = (x, y, z) => {
    const damp = y <= 14 ? 0.84 : y <= 22 ? 0.93 : 1.0;
    return shadeColorHex(dressedBlockColor(x, y, z, {
      baseHex: 0x85867d,
      plane: 'zy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x52524c,
      variation: 0.1,
      seed: 1217,
    }), damp);
  };
  const ashlarXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xbcb6a6,
    plane: 'xy',
    courseH: 5,
    blockW: 9,
    mortarHex: 0x827c6e,
    variation: 0.06,
    seed: 1223,
  });
  const ashlarXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xc2bca8,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x847e70,
    variation: 0.06,
    seed: 1229,
  });
  const oakDeckFn = paint('timber', 0x8a5f3b, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.08 });
  const oakDarkFn = paint('timber', 0x5a3c24, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 });
  const oakLeafFn = paint('timber', 0x734d2e, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 });
  const endgrainFn = paint('timber', 0xa67c52, { variance: 0.06 });
  const tileFn = (x, y, z) => {
    const rib = x % 4;
    const h = hash2(Math.floor(x / 4), Math.floor(z / 4), 1237);
    const base = h < 0.35 ? 0x9b432b : h < 0.72 ? 0xb55336 : 0xc96942;
    return shadeColorHex(base, rib === 0 ? 0.82 : rib === 2 ? 1.07 : 0.96);
  };
  const ironFn = paint('metal', 0x2d3138, { variance: 0.06 });
  const forgedFn = paint('metal', 0x3b3f47, { variance: 0.08 });
  const brassFn = (x, y, z) => lerpColorHex(0xa87d2c, 0xe8c45e, Math.sin(x * 0.25 + y * 0.3 + z * 0.2) * 0.5 + 0.5);
  const drySandFn = (x, y, z) => lerpColorHex(0xc4b18e, 0xa89270, hash2(x >> 1, z >> 1, 1249));
  const soilFn = (x, y, z) => lerpColorHex(0x634b34, 0x4d3a27, hash2(x >> 1, z >> 1, 1259));
  const mossLeafFn = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 1277);
    return h > 0.65 ? 0x52823f : h > 0.3 ? 0x39662d : 0x274720;
  };
  const flowerFn = (x, y, z) => {
    const h = hash2(x >> 1, z >> 1, 1283);
    return h < 0.4 ? 0xf2d15b : h < 0.72 ? 0xeeebd9 : 0x7c9dd1;
  };
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.35 + z * 0.4) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff0b3 : p > 0.3 ? 0xffbf47 : 0xd9801e;
  };

  // ---------------------------------------------------------------------------
  // 1. DRY Recessed Alluvial Channel & Stepped Stone Overflow Spillway (y = 0..4)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const inChannel = x >= 26 && x <= 117;
      if (!inChannel) {
        g.set(x, 0, z, wallStoneXZOrBed(x, z, bedStoneXZ), 'stone');
        g.set(x, 1, z, wallStoneXZOrBed(x, z, bedStoneXZ), 'stone');
      } else {
        // Watertight dry cobbled spillway floor with alluvial sand bar ridges
        const sandRibbon = Math.abs(x - cx + Math.sin(z * 0.08) * 9) < 8 && hash2(x >> 1, z >> 1, 1291) > 0.38;
        g.set(x, 0, z, bedStoneXZ(x, 0, z), 'stone');
        g.set(x, 1, z, bedStoneXZ(x, 1, z), 'stone');
        g.set(x, 2, z, sandRibbon ? drySandFn(x, 2, z) : bedStoneXZ(x, 2, z), sandRibbon ? 'sand' : 'stone');
        // Stepped dry weir overflow sill across mid-channel and downstream baffle ribs
        if (z >= 40 && z <= 68) {
          g.set(x, 3, z, ashlarXZ(x, 3, z), 'ashlar');
          g.set(x, 4, z, ashlarXZ(x, 4, z), 'ashlar');
        } else if (z >= 69 && z <= 76) {
          g.set(x, 3, z, ashlarXZ(x, 3, z), 'ashlar');
        } else if (z >= 84 && z <= 88) {
          // Energy-dissipator dry baffle curb across downstream plunge apron
          if ((x - 30) % 12 < 7) {
            g.set(x, 3, z, bedStoneXZ(x, 3, z), 'stone');
            g.set(x, 4, z, ashlarXZ(x, 4, z), 'ashlar');
          }
        }
      }
    }
  }
  // Framing low riverstone wing-walls along upstream & downstream channel curbs
  for (const [wx0, wx1] of [[24, 29], [114, 119]]) {
    fillBox(g, wx0, 2, zMin, wx1, 12, 27, wallStoneZY, 'stone');
    fillBox(g, wx0, 2, 85, wx1, 12, zMax, wallStoneZY, 'stone');
    fillBox(g, wx0 - 1, 12, zMin, wx1 + 1, 14, 27, ashlarXZ, 'ashlar');
    fillBox(g, wx0 - 1, 12, 85, wx1 + 1, 14, zMax, ashlarXZ, 'ashlar');
  }
  // Low stone weir lip sealing north/south ends slightly to read as dry stone trough
  fillBox(g, 28, 2, zMin, 115, 4, zMin + 3, ashlarXZ, 'ashlar');
  fillBox(g, 28, 2, zMax - 3, 115, 4, zMax, ashlarXZ, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, bedStoneXZ, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Battered Riverstone Embankments & Wildflower Meadow Verges (West & East)
  // ---------------------------------------------------------------------------
  const bankTopY = 30;
  for (const side of ['west', 'east']) {
    const isWest = side === 'west';
    const xOuter = isWest ? xMin : xMax;
    const xInner = isWest ? 30 : 113;
    const bx0 = Math.min(xOuter, xInner);
    const bx1 = Math.max(xOuter, xInner);

    // Core battered stone revetment supporting approaches & verges (orthogonal XY/ZY coursing!)
    fillBox(g, bx0, 2, zMin + 2, bx1, bankTopY, zMax - 2, (x, y, z) => (
      x <= bx0 + 1 || x >= bx1 - 1 || x === xInner ? wallStoneZY(x, y, z) : wallStoneXY(x, y, z)
    ), 'stone');
    // Outer side embankment relieving pilasters & corner quoins for rich 360-degree masonry detail
    for (const pz of [22, 54, 86]) {
      fillBox(g, xOuter, 2, pz, xOuter, bankTopY - 2, pz + 4, ashlarXY, 'ashlar');
    }
    fillBox(g, xOuter, 12, zMin + 4, xOuter, 14, zMax - 4, ashlarXZ, 'ashlar');

    // Step outer meadow slopes inward slightly on far north/south edges for natural organic ground
    for (let y = 24; y <= bankTopY; y += 1) {
      g.clearBox(bx0, y, zMin + 2, bx1, y, zMin + 3);
      g.clearBox(bx0, y, zMax - 3, bx1, y, zMax - 2);
    }

    // Walkable cobble approach road leading onto bridge deck (z = 36..75)
    fillBox(g, bx0, bankTopY, 34, bx1, bankTopY + 2, 77, ashlarXZ, 'ashlar');
    // Curb stones framing the road approach
    fillBox(g, bx0, bankTopY + 2, 33, bx1, bankTopY + 4, 35, ashlarXZ, 'ashlar');
    fillBox(g, bx0, bankTopY + 2, 76, bx1, bankTopY + 4, 78, ashlarXZ, 'ashlar');

    // Lush meadow soil & grass turf verges north & south of the approach road
    for (const [vz0, vz1] of [[zMin + 4, 32], [79, zMax - 4]]) {
      fillBox(g, bx0 + 1, bankTopY - 2, vz0, bx1 - 1, bankTopY, vz1, soilFn, 'soil');
      fillBox(g, bx0 + 1, bankTopY + 1, vz0, bx1 - 1, bankTopY + 2, vz1, mossLeafFn, 'foliage');
      // Wildflower meadow clusters along grassy embankment tops
      const wx = isWest ? 16 : 126;
      fillEllipsoid(g, wx, bankTopY + 3, (vz0 + vz1) * 0.5, 6.5, 2.8, 7.0, mossLeafFn, 'foliage');
      for (const [ox, oz] of [[-3, -2], [2, 1], [0, 4], [-2, 3], [3, -3]]) {
        fillBox(g, wx + ox, bankTopY + 4, Math.round((vz0 + vz1) * 0.5) + oz, wx + ox + 1, bankTopY + 5, Math.round((vz0 + vz1) * 0.5) + oz + 1, flowerFn, 'foliage');
      }
    }
    // Corner ashlar quay quoins along river-facing edge
    for (let y = 4; y < bankTopY; y += 6) {
      const qx0 = isWest ? xInner - 2 : xInner;
      const qx1 = isWest ? xInner + 1 : xInner + 3;
      fillBox(g, qx0, y, 27, qx1, y + 3, 30, ashlarXY, 'ashlar');
      fillBox(g, qx0, y, 81, qx1, y + 3, 84, ashlarXY, 'ashlar');
    }
  }

  // Stepped low stone bank-maintenance stairs down West-South embankment corner into dry riverbed
  for (let i = 0; i < 6; i += 1) {
    const sy = 5 + i * 4;
    const sz = 92 - i * 2;
    fillBox(g, 28, sy - 3, sz, 34, sy, sz + 3, ashlarXZ, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 3. Twin Barrel-Vaulted Ashlar Mill-Dam Bridge Arches (x = 29..114, z = 28..83)
  // ---------------------------------------------------------------------------
  const brZ0 = 28;
  const brZ1 = 83;
  const archLeftCx = 50;
  const archRightCx = 94;
  const archR = 14; // 1.40m wide sluice arch openings!
  const archSpringY = 12;

  // Heavy masonry bridge body across the entire channel
  fillBox(g, 29, 3, brZ0, 114, 31, brZ1, (x, y, z) => (
    (z === brZ0 || z === brZ1) ? wallStoneXY(x, y, z) : wallStoneZY(x, y, z)
  ), 'stone');

  // Carve twin crisp barrel-vaulted sluice arches cleanly North-to-South!
  for (const acx of [archLeftCx, archRightCx]) {
    for (let z = brZ0 - 1; z <= brZ1 + 1; z += 1) {
      for (let y = 3; y <= archSpringY + archR; y += 1) {
        for (let x = acx - archR; x <= acx + archR; x += 1) {
          const dx = x - acx;
          const dy = y - archSpringY;
          const insideArch = dy <= 0 ? Math.abs(dx) <= archR : (dx * dx + dy * dy <= archR * archR);
          if (insideArch) {
            g.clear(x, y, z);
          }
        }
      }
    }
    // Dressed projecting ashlar voussoir arch rings & proud keystone on BOTH faces!
    for (const faceZ of [brZ0, brZ1]) {
      const dir = faceZ === brZ0 ? -1 : 1;
      for (let a = 0; a <= 180; a += 4) {
        const rad = (a * Math.PI) / 180;
        const vx = Math.round(acx + Math.cos(rad) * (archR + 1.4));
        const vy = Math.round(archSpringY + Math.sin(rad) * (archR + 1.4));
        const isKey = Math.abs(a - 90) <= 6;
        const radOut = isKey ? 2 : 1;
        fillBox(
          g,
          vx - (isKey ? 2 : 1),
          vy - (isKey ? 2 : 1),
          faceZ + (dir < 0 ? -radOut : 0),
          vx + (isKey ? 2 : 1),
          vy + (isKey ? 2 : 1),
          faceZ + (dir > 0 ? radOut : 0),
          ashlarXY,
          'ashlar'
        );
      }
      // Dressed vertical arch jamb quoins down to bed floor
      fillBox(g, acx - archR - 2, 3, faceZ + dir, acx - archR, archSpringY, faceZ, ashlarXY, 'ashlar');
      fillBox(g, acx + archR, 3, faceZ + dir, acx + archR + 2, archSpringY, faceZ, ashlarXY, 'ashlar');
    }
  }

  // Prominent triangular upstream cutwater pier ("starling") splitting the twin arches!
  for (let z = 14; z <= brZ0; z += 1) {
    const t = (z - 14) / (brZ0 - 14);
    const half = Math.max(1, Math.round(1 + t * 6.8));
    fillBox(g, cx - half, 2, z, cx + half, 25, z, wallStoneZY, 'stone');
    fillBox(g, cx - half - 1, 25, z, cx + half + 1, 27, z, ashlarXZ, 'ashlar');
    // Sloped triangular stone watershed hood capping cutwater
    const capY = 27 + Math.round(t * 5);
    fillBox(g, cx - half + 1, 27, z, cx + half - 1, capY, z, ashlarXZ, 'ashlar');
  }
  // Rounded downstream pier buttress nose (+Z)
  fillCylinder(g, cx, brZ1 + 3, 2, 26, 6.2, wallStoneZY, 'stone');
  fillCylinder(g, cx, brZ1 + 3, 26, 28, 6.8, ashlarXZ, 'ashlar');
  // Iron depth-gauge staff bolted to upstream side of central cutwater pier
  fillBox(g, cx - 1, 4, 15, cx, 24, 16, ironFn, 'iron');
  for (let my = 6; my <= 22; my += 4) {
    fillBox(g, cx - 2, my, 14, cx + 1, my, 15, brassFn, 'brass');
  }

  // Clinging ivy & river-moss tufts along masonry bridge cheeks
  for (const [mx, my, mz] of [[32, 18, brZ1 + 1], [112, 16, brZ1 + 1], [69, 14, 19], [33, 21, brZ0 - 1], [111, 20, brZ0 - 1]]) {
    fillEllipsoid(g, mx, my, mz, 3.8, 2.8, 1.8, mossLeafFn, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 4. Wide Unobstructed Timber Footbridge Deck (1.80m clear! z = 38..73)
  // ---------------------------------------------------------------------------
  // Heavy transverse oak bearer beams cantilevered with visible endgrain ends
  for (let bx = 32; bx <= 112; bx += 10) {
    fillBox(g, bx, 30, 31, bx + 2, 32, 80, oakDarkFn, 'timber');
    fillBox(g, bx, 30, 30, bx + 2, 32, 30, endgrainFn, 'endgrain');
    fillBox(g, bx, 30, 81, bx + 2, 32, 81, endgrainFn, 'endgrain');
  }
  // Longitudinal oak stringers & crisp planked footbridge deck
  fillBox(g, 28, 32, 33, 115, 33, 78, oakDeckFn, 'timber');
  // Slight side wheel-guard / kerbs framing the exact 36-vox (1.80m) clear walkway (even past post caps!)
  fillBox(g, 28, 34, 34, 115, 36, 36, oakDarkFn, 'timber');
  fillBox(g, 28, 34, 75, 115, 36, 77, oakDarkFn, 'timber');

  // Parapet oak posts + horizontal timber rails + subtle chamfered bronze cap bands
  const postXs = [31, 45, 59, 72, 85, 99, 112];
  for (const rz of [34, 75]) {
    for (const px of postXs) {
      fillBox(g, px, 34, rz, px + 2, 52, rz + 2, oakDarkFn, 'timber');
      fillBox(g, px, 51, rz, px + 2, 51, rz + 2, brassFn, 'brass');
      fillBox(g, px, 53, rz, px + 2, 53, rz + 2, ironFn, 'iron');
      // Corner iron gusset collars
      fillBox(g, px, 37, rz, px + 2, 38, rz + 2, ironFn, 'iron');
    }
    // Top cap rail & mid safety rail (2-vox thick for crisp LOD1 retention)
    fillBox(g, 29, 49, rz, 115, 51, rz + 2, oakDeckFn, 'timber');
    fillBox(g, 29, 42, rz + 1, 115, 43, rz + 1, ironFn, 'iron');
  }

  // ---------------------------------------------------------------------------
  // 5. Twin Iron Rack-and-Pinion Oak Sluice Gates (Upstream -Z face, z = 25)
  // ---------------------------------------------------------------------------
  // West gate partially raised (lift = 10) exposing dry arch tunnel; East gate lowered (lift = 2)
  drawSluiceGateAssembly(
    g,
    archLeftCx,
    25,
    10,
    oakLeafFn,
    oakDarkFn,
    endgrainFn,
    ironFn,
    forgedFn,
    brassFn,
    tileFn
  );
  drawSluiceGateAssembly(
    g,
    archRightCx,
    25,
    2,
    oakLeafFn,
    oakDarkFn,
    endgrainFn,
    ironFn,
    forgedFn,
    brassFn,
    tileFn
  );

  // Narrow upstream maintenance catwalk planks joining twin sluice gantries (z = 29..34)
  fillBox(g, 33, 32, 29, 111, 33, 34, oakDeckFn, 'timber');

  // ---------------------------------------------------------------------------
  // 6. Bank Props: Amber Bollard Lanterns, Spare Stop-Logs & Mooring Capstan
  // ---------------------------------------------------------------------------
  // Twin amber lantern bollards flanking West & East approaches (outside 1.80m clear span!)
  drawBollardLantern(g, 24, 32, 33, 18, oakDarkFn, 'timber', ironFn, brassFn, warmGlow);
  drawBollardLantern(g, 24, 32, 76, 18, oakDarkFn, 'timber', ironFn, brassFn, warmGlow);
  drawBollardLantern(g, 117, 32, 33, 18, oakDarkFn, 'timber', ironFn, brassFn, warmGlow);
  drawBollardLantern(g, 117, 32, 76, 18, oakDarkFn, 'timber', ironFn, brassFn, warmGlow);

  // Stacked spare oak stop-logs resting on masonry skids on West-South meadow apron
  fillBox(g, 8, 32, 85, 22, 33, 86, oakDarkFn, 'timber');
  fillBox(g, 8, 32, 95, 22, 33, 96, oakDarkFn, 'timber');
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 3 - row; col += 1) {
      const lx = 9 + col * 4 + row * 2;
      const ly = 34 + row * 3;
      fillBox(g, lx, ly, 84, lx + 2, ly + 2, 98, oakLeafFn, 'timber');
      fillBox(g, lx, ly, 83, lx + 2, ly + 2, 83, endgrainFn, 'endgrain');
      fillBox(g, lx, ly, 99, lx + 2, ly + 2, 99, endgrainFn, 'endgrain');
    }
  }

  // Iron mooring capstan / bollard with brass cap on East-North quay
  fillCylinder(g, 127, 20, 32, 34, 4.0, ashlarXZ, 'ashlar');
  fillCylinder(g, 127, 20, 35, 42, 2.5, ironFn, 'iron');
  fillCylinder(g, 127, 20, 42, 44, 3.2, brassFn, 'brass');
  drawLine6(g, 125, 36, 20, 129, 36, 20, forgedFn, 'forged_metal', 0.85);

  return g;
}

function wallStoneXZOrBed(x, z, bedStoneXZ) {
  return bedStoneXZ(x, 0, z);
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_footbridge_deck`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -0.9,
      maxZ: 0.9,
      topY: 1.7,
      bottomY: 1.5,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_west_embankment`,
      minX: -3.35,
      maxX: -2.0,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 1.65,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_embankment`,
      minX: 2.0,
      maxX: 3.35,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 1.65,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_dry_spillway_floor`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishInfraHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '河谷石砌双闸堰桥',
  nameEn: 'Rivervale Stone Millweir & Twin Sluice Bridge',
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
