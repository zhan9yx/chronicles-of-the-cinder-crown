/**
 * @file src/content/packs/maritime/regional_vessels_and_skiffs/vsl_alp_clifferry_cable_gondola.js
 * Wave 6C-3 Regional Watercraft & Aerial Vehicle 4/4: `vsl_alp_clifferry_cable_gondola`
 * (Alpine Clifferry Cable Gondola / 高山崖渡铁轭索道吊舱)
 *
 * Sculpted at 0.03125m micro-voxel precision (~3.4m long x 2.4m wide x 3.6m tall):
 * - Heavy low highland-larch timber docking cradle with cross-notched sleepers,
 *   angled chock wedges, and iron corner plates grounding the cabin cleanly at y = 0.
 * - Chamfered octagonal alpine larch-and-forged-iron cabin tub with diagonal X-braced
 *   waist panels, riveted steel waist bands, twin facing benches with crimson wool
 *   cushions, and latched side embarkation gates.
 * - Open slatted safety rails around the upper gallery topped by a compact arched
 *   slate-shingled weather canopy with light alpine frost dusting.
 * - Twin curved riveted forged-iron suspension yoke arms converging cleanly overhead
 *   into a steel bogie frame carrying two thick V-grooved pulley sheaves with brass hubs.
 * - Hanging brass frost-lantern glowing warm amber beneath the forward canopy eave
 *   and coiled rescue rope clipped to the cabin side.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static water.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'vsl_alp_clifferry_cable_gondola';

const VS = 0.03125;
const DIM_X = 88;
const DIM_Y = 126;
const DIM_Z = 122;
const CX = 44;
const CZ = 61;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'tile',
  'fabric',
  'silk',
  'thatch',
  'glass',
  'snow',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '高山崖渡铁轭索道吊舱',
  nameEn: 'Alpine Clifferry Cable Gondola',
  lore: '悬吊于高海拔落叶松绝壁之间的崖渡索道吊舱，停靠在低矮重木泊舱托架上，配有落叶松格栅护栏、铆钉锻铁悬吊弯轭、顶部双槽钢滑轮组与黄铜防霜提灯。',
  category: 'vessel',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'marches_ironthorn',
  functionalSlotType: 'decor',
  footprintW: 3,
  footprintD: 4,
  heightM: 3.59,
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['highland_windswept_larch']),
  tags: Object.freeze([
    'regional_vessels_and_skiffs',
    'alpine',
    'clifferry',
    'cable_gondola',
    'maritime',
    'highland_windswept_larch',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_gondola_gate',
    role: 'crew_deck',
    position: Object.freeze({ x: 1.05, y: 0.45, z: 0 }),
    normal: Object.freeze({ x: 1, y: 0, z: 0 }),
  }),
  Object.freeze({
    id: 'sock_gondola_brake_lever',
    role: 'helm',
    position: Object.freeze({ x: 0, y: 0.9, z: 0.85 }),
    normal: Object.freeze({ x: 0, y: 0, z: -1 }),
  }),
]);

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.9));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.1) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    if (r <= 0.52) {
      if (g.inBounds(cx, cy, cz)) g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  return {
    larchWarm: paint('timber', 0x8c5b34, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.09 }),
    larchDark: paint('timber', 0x563822, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    larchDeck: paint('timber', 0x764e2e, { plane: 'xz', grainAxis: 'z', plankW: 3, plankLen: 16, variance: 0.09 }),
    cradleBeam: paint('timber', 0x453124, { plane: 'xz', grainAxis: 'z', plankW: 3, plankLen: 20, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb08657, { variance: 0.09 }),
    iron: paint('metal', 0x353b45, { variance: 0.08 }),
    forged: paint('metal', 0x22262e, { variance: 0.07 }),
    brass: paint('metal', 0xd19f3d, { variance: 0.06 }),
    brassDark: paint('metal', 0x997125, { variance: 0.08 }),
    slate: paint('tile', 0x3a4350, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 }),
    slateDark: paint('tile', 0x282f3a, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 }),
    woolCrimson: paint('plaster', 0x8c2826, { plane: 'xz', variance: 0.08 }),
    woolTrim: paint('silk', 0xc99632, { variance: 0.07 }),
    rope: paint('thatch', 0xa68955, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    snow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xdbe5ee : 0xc5d3df),
    glassTint: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xaec8d9 : 0x93b2c7),
    frostGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffbf4d : 0xffe69c),
  };
}

/** Build a thick grooved steel pulley sheave wheel oriented in the YZ plane (rolling along Z). */
function buildGroovedSheave(g, sx, sy, sz, radius, pal) {
  const halfThick = 3;
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r > radius + 0.25) continue;
      for (let dx = -halfThick; dx <= halfThick; dx += 1) {
        const adx = Math.abs(dx);
        // Deep V-groove carved around the outer rim circumference!
        const grooveCut = adx <= 1 ? 2.4 : adx === 2 ? 0.8 : 0;
        const rimOuter = radius - grooveCut;
        const isFlange = r >= radius - 3.0 && r <= rimOuter;
        const isHub = r <= 2.6;
        if (!isFlange && !isHub) continue;
        const px = sx + dx;
        const py = sy + dy;
        const pz = sz + dz;
        if (!g.inBounds(px, py, pz)) continue;
        if (isHub) {
          g.set(px, py, pz, adx === halfThick ? pal.brass(px, py, pz) : pal.forged(px, py, pz), adx === halfThick ? 'brass' : 'forged_metal');
        } else {
          const col = adx === halfThick ? pal.iron : pal.forged;
          const mat = adx === halfThick ? 'iron' : 'forged_metal';
          g.set(px, py, pz, col(px, py, pz), mat);
        }
      }
    }
  }
  // 6 solid forged-iron spokes connecting hub to inner rim ring
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    drawBeam(
      g,
      [sx, sy + Math.sin(a) * 2.2, sz + Math.cos(a) * 2.2],
      [sx, sy + Math.sin(a) * (radius - 2.6), sz + Math.cos(a) * (radius - 2.6)],
      0.9,
      0.8,
      pal.iron,
      'iron'
    );
  }
  // Brass grease axle cap protruding cleanly
  g.box(sx - halfThick - 1, sy - 1, sz - 1, sx + halfThick + 1, sy + 1, sz + 1, pal.brass, 'brass');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Low heavy timber docking cradle resting squarely at y = 0..9 (length z = 7..115 -> 3.41m!)
  const crX0 = CX - 31;
  const crX1 = CX + 31;
  const crZ0 = 7;
  const crZ1 = 115;

  // Two heavy longitudinal larch sleeper beams grounded at y = 0..4
  g.box(CX - 25, 0, crZ0, CX - 19, 4, crZ1, pal.cradleBeam, 'timber');
  g.box(CX + 19, 0, crZ0, CX + 25, 4, crZ1, pal.cradleBeam, 'timber');
  // Endgrain caps on sleeper ends
  g.box(CX - 24, 1, crZ0, CX - 20, 3, crZ0, pal.endgrain, 'endgrain');
  g.box(CX + 20, 1, crZ0, CX + 24, 3, crZ0, pal.endgrain, 'endgrain');
  g.box(CX - 24, 1, crZ1, CX - 20, 3, crZ1, pal.endgrain, 'endgrain');
  g.box(CX + 20, 1, crZ1, CX + 24, 3, crZ1, pal.endgrain, 'endgrain');

  // Four transverse cross-ties with iron tie-plates & beveled docking chocks
  for (const tz of [16, 44, 78, 106]) {
    g.box(crX0, 0, tz - 3, crX1, 5, tz + 3, pal.larchDark, 'timber');
    g.box(crX0, 0, tz - 3, crX0 + 3, 2, tz + 3, pal.forged, 'forged_metal');
    g.box(crX1 - 3, 0, tz - 3, crX1, 2, tz + 3, pal.forged, 'forged_metal');
    // Angled side chock wedges cradling the lower gondola hull chassis
    for (const s of [-1, 1]) {
      drawBeam(g, [CX + s * 30, 4, tz], [CX + s * 25, 11, tz], 2.0, 1.5, pal.cradleBeam, 'timber');
      g.box(CX + s * 29, 5, tz - 2, CX + s * 31, 6, tz + 2, pal.iron, 'iron');
    }
  }
  // Low rubber/iron bumper stops at cradle ends (z = 9 & z = 113)
  g.box(CX - 18, 5, crZ0 + 2, CX + 18, 8, crZ0 + 5, pal.forged, 'forged_metal');
  g.box(CX - 18, 5, crZ1 - 5, CX + 18, 8, crZ1 - 2, pal.forged, 'forged_metal');

  // 2. Gondola timber-and-forged-iron cabin tub (seated solidly on cradle at y = 6..34)
  const cabHW = 28;
  const cabHL = 44; // z = 17..105
  const z0 = CZ - cabHL;
  const z1 = CZ + cabHL;
  const chamfer = 8;

  // Heavy iron underframe chassis skid-rails seating straight onto cradle cross-ties
  g.box(CX - 22, 6, z0 + 4, CX + 22, 9, z1 - 4, pal.forged, 'forged_metal');
  for (const bz of [z0 + 14, CZ - 12, CZ + 12, z1 - 14]) {
    g.box(CX - cabHW + 2, 7, bz - 2, CX + cabHW - 2, 9, bz + 2, pal.iron, 'iron');
  }

  // Chamfered octagonal cabin floor deck (y = 10..12)
  for (let z = z0; z <= z1; z += 1) {
    const dz = Math.max(0, Math.abs(z - CZ) - (cabHL - chamfer));
    const hw = cabHW - dz;
    g.box(CX - hw, 10, z, CX + hw, 12, z, pal.larchDeck, 'timber');
    // Iron edge kick-skirt
    g.box(CX - hw, 10, z, CX - hw, 13, z, pal.forged, 'forged_metal');
    g.box(CX + hw, 10, z, CX + hw, 13, z, pal.forged, 'forged_metal');
  }

  // Paneled lower cabin waist walls (y = 13..32) with side embarkation gates
  for (let z = z0; z <= z1; z += 1) {
    const dz = Math.max(0, Math.abs(z - CZ) - (cabHL - chamfer));
    const hw = cabHW - dz;
    const isGate = Math.abs(z - CZ) <= 9; // centered embarkation gate on +X/-X
    for (let y = 13; y <= 32; y += 1) {
      const isBelt = y === 13 || y === 22 || y === 31 || y === 32;
      const isCorner = Math.abs(z - CZ) >= cabHL - chamfer - 1;
      for (const s of [-1, 1]) {
        const px = CX + s * hw;
        const innerX = px - s;
        if (isGate && y > 16) continue; // open step-in gate recess
        const col = isBelt || isCorner ? pal.forged : pal.larchWarm;
        const mat = isBelt || isCorner ? 'forged_metal' : 'timber';
        g.set(px, y, z, col(px, y, z), mat);
        g.set(innerX, y, z, pal.larchDark(innerX, y, z), 'timber');
        if (isBelt && Math.abs(z - CZ) % 6 === 0 && !isGate) {
          g.set(px + s, y, z, pal.brass(px, y, z), 'brass');
        }
      }
      // Front & rear full solid waist bulkheads
      if (z === z0 || z === z1 || z === z0 + 1 || z === z1 - 1) {
        const isBeltEnd = y === 13 || y === 22 || y === 31 || y === 32;
        g.box(CX - hw, y, z, CX + hw, y, z, isBeltEnd ? pal.forged : pal.larchWarm, isBeltEnd ? 'forged_metal' : 'timber');
      }
    }
  }

  // Diagonal iron X-bracing straps on outer cabin waist panels for authentic alpine look
  for (const s of [-1, 1]) {
    for (const [za, zb] of [[z0 + 10, CZ - 12], [CZ + 12, z1 - 10]]) {
      const wx = CX + s * (cabHW + 1);
      drawBeam(g, [wx, 14, za], [wx, 30, zb], 0.72, 0.72, pal.iron, 'iron');
      drawBeam(g, [wx, 30, za], [wx, 14, zb], 0.72, 0.72, pal.iron, 'iron');
    }
  }
  // Low hinged iron embarkation gate latch bars across +X/-X gates (waist-height)
  for (const s of [-1, 1]) {
    g.box(CX + s * cabHW, 29, CZ - 9, CX + s * cabHW, 31, CZ + 9, pal.iron, 'iron');
    g.box(CX + s * cabHW, 21, CZ - 9, CX + s * cabHW, 23, CZ + 9, pal.iron, 'iron');
    g.box(CX + s * (cabHW + 1), 28, CZ + 6, CX + s * (cabHW + 1), 31, CZ + 8, pal.brass, 'brass');
  }

  // 3. Slatted panoramic safety rails around upper cabin gallery (y = 33..49)
  for (let z = z0; z <= z1; z += 1) {
    const dz = Math.max(0, Math.abs(z - CZ) - (cabHL - chamfer));
    const hw = cabHW - dz;
    const isSlat = z % 5 === 0 || z === z0 || z === z1;
    const isGate = Math.abs(z - CZ) <= 8;
    for (const s of [-1, 1]) {
      const px = CX + s * hw;
      if (!isGate) {
        // Chamfered wooden handrail cap at y = 48..49
        g.box(px - 1, 48, z, px + 1, 49, z, pal.larchDark, 'timber');
        if (isSlat) {
          g.box(px, 33, z, px, 47, z, pal.larchWarm, 'timber');
          if (z % 10 === 0) g.set(px + s, 40, z, pal.iron(px, 40, z), 'iron');
        }
      }
    }
    if (z === z0 || z === z1) {
      // End handrails & vertical slats
      g.box(CX - hw, 48, z, CX + hw, 49, z, pal.larchDark, 'timber');
      for (let x = CX - hw; x <= CX + hw; x += 5) {
        g.box(x, 33, z, x, 47, z, pal.larchWarm, 'timber');
      }
    }
  }

  // Heavy forged-iron corner stanchions supporting canopy roof continuously (y = 12..72)
  for (const sx of [-1, 1]) {
    for (const sz of [z0 + 8, CZ - 10, CZ + 10, z1 - 8]) {
      const px = CX + sx * (cabHW - 1);
      g.box(px - 1, 32, sz - 1, px + 1, 70, sz + 1, pal.forged, 'forged_metal');
      // Brass collar sleeves halfway & under eave
      g.box(px - 1, 49, sz - 1, px + 1, 50, sz + 1, pal.brass, 'brass');
      g.box(px - 1, 66, sz - 1, px + 1, 68, sz + 1, pal.brassDark, 'brass');
    }
  }

  // 4. Interior twin facing passenger benches with crimson wool cushions & brake lever
  for (const bz of [z0 + 13, z1 - 13]) {
    g.box(CX - 22, 18, bz - 5, CX + 22, 20, bz + 5, pal.larchWarm, 'timber');
    g.box(CX - 20, 21, bz - 4, CX + 20, 22, bz + 4, pal.woolCrimson, 'fabric');
    g.box(CX - 20, 21, bz - 4, CX + 20, 21, bz - 4, pal.woolTrim, 'silk');
    g.box(CX - 20, 21, bz + 4, CX + 20, 21, bz + 4, pal.woolTrim, 'silk');
    // Iron bench legs grounding cleanly into floor deck
    g.box(CX - 20, 12, bz - 3, CX - 18, 18, bz + 3, pal.forged, 'forged_metal');
    g.box(CX + 18, 12, bz - 3, CX + 20, 18, bz + 3, pal.forged, 'forged_metal');
  }
  // Alpine brake/hand-crank console near forward gate
  drawBeam(g, [CX + 15, 12, z1 - 10], [CX + 15, 34, z1 - 10], 1.2, 1.0, pal.forged, 'forged_metal');
  g.box(CX + 13, 33, z1 - 12, CX + 17, 36, z1 - 8, pal.brass, 'brass');

  // 5. Compact arched slate-shingle weather canopy roof with alpine snow dusting
  const roofHW = 32;
  const roofZ0 = z0 - 2;
  const roofZ1 = z1 + 2;
  for (let z = roofZ0; z <= roofZ1; z += 1) {
    for (let dx = -roofHW; dx <= roofHW; dx += 1) {
      const t = dx / roofHW;
      const archY = Math.round(69 + Math.sqrt(Math.max(0, 1 - t * t * 0.96)) * 10.5);
      const isTrim = Math.abs(dx) >= roofHW - 1 || z === roofZ0 || z === roofZ1;
      const driftNoise = Math.sin(z * 0.14 + dx * 0.11) * 0.5 + Math.cos(z * 0.08 - dx * 0.17) * 0.5;
      const nearRidge = Math.abs(dx) <= 13 && driftNoise > -0.25;
      const nearEave = Math.abs(dx) >= 18 && Math.abs(dx) <= roofHW - 3 && driftNoise > 0.32;
      const isSnow = !isTrim && (nearRidge || nearEave);
      // Solid 2-vox thick roof vault
      g.set(CX + dx, archY - 1, z, pal.larchDark(CX + dx, archY - 1, z), 'timber');
      if (isTrim) {
        g.set(CX + dx, archY, z, pal.forged(CX + dx, archY, z), 'forged_metal');
      } else if (isSnow) {
        g.set(CX + dx, archY, z, pal.slate(CX + dx, archY, z), 'tile');
        g.set(CX + dx, archY + 1, z, pal.snow(CX + dx, archY + 1, z), 'snow');
      } else {
        const col = (Math.floor(z / 5) & 1) === 0 ? pal.slate : pal.slateDark;
        g.set(CX + dx, archY, z, col(CX + dx, archY, z), 'tile');
      }
    }
  }
  // Exposed timber roof trusses tying arch ribs cleanly onto stanchions
  for (const tz of [z0 + 8, CZ - 10, CZ + 10, z1 - 8]) {
    g.box(CX - 28, 69, tz - 1, CX + 28, 70, tz + 1, pal.larchDark, 'timber');
    g.box(CX - 2, 70, tz - 1, CX + 2, 78, tz + 1, pal.forged, 'forged_metal');
  }

  // 6. Riveted Forged-Iron Suspension Yoke Arms & Twin Grooved Pulley Sheaves!
  // Twin curved yoke arms embrace the gondola flanks outside the cabin walls (x = +-37 -> 2.4m total!)
  for (const s of [-1, 1]) {
    const yokePts = [
      [CX + s * 29, 26, CZ], // bolted low side trunnion anchor on cabin chassis belt
      [CX + s * 36, 48, CZ],
      [CX + s * 37, 68, CZ],
      [CX + s * 32, 82, CZ],
      [CX + s * 16, 92, CZ],
      [CX + s * 5, 96, CZ],
    ];
    for (let i = 0; i < yokePts.length - 1; i += 1) {
      drawBeam(g, yokePts[i], yokePts[i + 1], 2.1, 1.9, pal.forged, 'forged_metal');
    }
    // Lower gusset bracket & brass pivot bolts clamping yoke securely to cabin waist belt
    g.box(CX + s * 27, 22, CZ - 4, CX + s * 31, 31, CZ + 4, pal.forged, 'forged_metal');
    g.box(CX + s * 31, 25, CZ - 2, CX + s * 32, 28, CZ + 2, pal.brass, 'brass');
    // Secondary diagonal stabilizing struts anchoring yoke arms fore & aft to roof edges
    drawBeam(g, [CX + s * 34, 72, CZ], [CX + s * 27, 69, CZ - 10], 1.25, 1.15, pal.iron, 'iron');
    drawBeam(g, [CX + s * 34, 72, CZ], [CX + s * 27, 69, CZ + 10], 1.25, 1.15, pal.iron, 'iron');
    // Brass rivets stamped visibly up the forged yoke arm
    for (const [ry, rx] of [[42, 34], [58, 37], [75, 35], [87, 25]]) {
      g.box(CX + s * (rx + 1), ry, CZ - 1, CX + s * (rx + 1), ry + 1, CZ + 1, pal.brass, 'brass');
    }
  }

  // Overhead bogie carriage beam linking both yoke arms along Z & exposing twin spoked sheaves!
  g.box(CX - 6, 94, CZ - 20, CX + 6, 97, CZ + 20, pal.forged, 'forged_metal');
  // Sleek tapered A-frame bearing stanchions framing the hubs without blocking the V-grooved rims
  for (const s of [-1, 1]) {
    const px = CX + s * 5;
    for (const sz of [CZ - 13, CZ + 13]) {
      drawBeam(g, [px, 95, sz - 7], [px, 104, sz], 1.25, 1.25, pal.iron, 'iron');
      drawBeam(g, [px, 95, sz + 7], [px, 104, sz], 1.25, 1.25, pal.iron, 'iron');
      // Small upper guard bracket cap behind bearing axle
      g.box(px - (s < 0 ? 0 : 0), 102, sz - 2, px + (s > 0 ? 1 : -1), 106, sz + 2, pal.forged, 'forged_metal');
    }
    // Lower sleek tie rail connecting both stanchions cleanly
    g.box(px, 95, CZ - 16, px + s, 98, CZ + 16, pal.iron, 'iron');
  }
  // Twin large grooved pulley sheaves mounted at CZ - 13 and CZ + 13 (top reaches y = 114 -> 3.56m!)
  buildGroovedSheave(g, CX, 104, CZ - 13, 10, pal);
  buildGroovedSheave(g, CX, 104, CZ + 13, 10, pal);
  // Central steel cable guide saddle bar joining sheaves at top (cleanly capped, zero floating loose cable)
  g.box(CX - 2, 95, CZ - 2, CX + 2, 104, CZ + 2, pal.forged, 'forged_metal');
  g.box(CX - 3, 98, CZ - 3, CX + 3, 99, CZ + 3, pal.brass, 'brass');

  // 7. Hanging Glowing Brass Frost-Lantern beneath forward canopy eave brow (+Z)
  const lx = CX;
  const lz = z1 + 4;
  // Bracket anchored solidly into the arched canopy crown (y = 78..79) & fascia beam
  drawBeam(g, [lx, 79, z1], [lx, 74, lz], 0.9, 0.85, pal.forged, 'forged_metal');
  drawBeam(g, [lx, 78, z1 - 3], [lx, 78, z1 + 2], 1.0, 0.9, pal.forged, 'forged_metal');
  drawBeam(g, [lx, 74, lz], [lx, 65, lz], 0.8, 0.78, pal.forged, 'forged_metal');
  g.box(lx - 3, 62, lz - 3, lx + 3, 64, lz + 3, pal.brassDark, 'brass');
  g.box(lx - 2, 64, lz - 2, lx + 2, 65, lz + 2, pal.brass, 'brass');
  g.box(lx - 2, 55, lz - 2, lx + 2, 61, lz + 2, pal.frostGlow, 'emissive_rune');
  g.box(lx - 3, 54, lz - 3, lx + 3, 54, lz + 3, pal.brassDark, 'brass');
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      g.box(lx + sx, 54, lz + sz, lx + sx, 62, lz + sz, pal.brass, 'brass');
    }
  }
  for (const s of [-3, 3]) {
    g.box(lx + s, 56, lz - 1, lx + s, 60, lz + 1, pal.glassTint, 'glass');
    g.box(lx - 1, 56, lz + s, lx + 1, 60, lz + s, pal.glassTint, 'glass');
  }

  // Coiled alpine hemp rescue line clipped onto outer rear cabin bracket
  const rx = CX - cabHW - 3;
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 4.6 && d >= 2.1) {
        g.set(rx, 24 + dy, z0 + 18 + dz, pal.rope(rx, 24 + dy, z0 + 18 + dz), 'thatch');
        g.set(rx + 1, 24 + dy, z0 + 18 + dz, pal.rope(rx + 1, 24 + dy, z0 + 18 + dz), 'thatch');
      }
    }
  }
  // Iron hook peg connecting coil straight into cabin side wall
  g.box(CX - cabHW - 3, 27, z0 + 17, CX - cabHW, 29, z0 + 19, pal.forged, 'forged_metal');

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
