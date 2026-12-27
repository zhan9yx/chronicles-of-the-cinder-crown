/**
 * @file src/content/packs/buildings_rural/rural_farmland_and_harvest/frm_alluvial_windmill_grain_silo.js
 * Pastoral Farmland Landmark 2/4: `frm_alluvial_windmill_grain_silo`
 * (Alluvial Fieldstone Windmill & Grain Silo / 冲积原野石砌风车谷仓)
 *
 * Tapered fieldstone countryside windmill tower (~5.4m x 5.4m x 8.4m tall)
 * sculpted at 0.05m micro-voxel precision:
 * - Grounded battered fieldstone plinth with moss-flecked rubble skirt, stone loading
 *   apron, leaning spare millstone, stacked burlap grain sacks, and wooden crate.
 * - Tapered cylindrical stone masonry shaft (~5.4m tall) with dressed limestone quoins
 *   around staggered mullioned amber loft windows and an arched oak front doorway with
 *   voussoir surround, iron hinges, stone threshold steps, and hanging storm lantern.
 * - Corbeled ashlar gallery collar supporting a boat-shaped shingled revolving timber
 *   cap crowned with a brass finial spire and anchored rear oak tailpole A-frame.
 * - Four massive diagonal latticed canvas-draped windmill sail arms (`r >= 0.95`
 *   cross-lattice struts and 2-vox billowing canvas panels so LOD1 stays 100% unbroken!).
 * - Attached round fieldstone grain silo annex on the -X side capped with a conical
 *   terracotta dome and connected via an angled timber grain-sack chute.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'frm_alluvial_windmill_grain_silo';

const VS = 0.05;
const DIM_X = 122;
const DIM_Y = 178;
const DIM_Z = 124;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'fabric',
  'iron',
  'brass',
  'foliage',
  'soil',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '冲积原野石砌风车谷仓',
  nameEn: 'Alluvial Fieldstone Windmill and Grain Silo',
  lore: '矗立于晨冠冲积田野的锥形毛石风车塔楼，覆以木瓦旋转帽顶与四面巨型格栅帆布风翼，旁附圆筒形红瓦谷仓、斜置谷袋滑道与拱顶橡木正门。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 3,
  footprintW: 5.4,
  footprintD: 5.4,
  wallHeightM: 5.6,
  totalHeightM: 8.4,
  roofStyle: 'revolving_shingled_windmill_cap',
  massingTopology: 'tapered_stone_tower_attached_silo_four_sail_arms',
  signatureFeature: 'four_latticed_canvas_windmill_sails_tailpole_and_grain_sack_chute',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'dawncrest_alluvial_farmland',
    'windward_meadows',
    'alluvial',
  ]),
  tags: Object.freeze([
    'rural_farmland_and_harvest',
    'windmill',
    'grain_silo',
    'farmstead',
    'dawncrest',
    'alluvial',
    'landmark',
    'pastoral',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_windmill_door',
    role: 'door_entry',
    position: Object.freeze({ x: 0.45, y: 0.25, z: 1.9 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_windmill_chute',
    role: 'workstation',
    position: Object.freeze({ x: -1.9, y: 0.45, z: 0.9 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 5.4,
  depthM: 5.4,
  storeyHeightsM: Object.freeze([2.4, 2.2, 3.8]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_windmill_door', offsetM: Object.freeze([0.45, 0.25, 1.9]), widthM: 1.0, heightM: 1.9 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-2.7, -2.7]),
    Object.freeze([2.7, -2.7]),
    Object.freeze([2.7, 2.7]),
    Object.freeze([-2.7, 2.7]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'tower_body', materialKey: 'stone' }),
    Object.freeze({ zone: 'trim', materialKey: 'ashlar' }),
    Object.freeze({ zone: 'cap', materialKey: 'tile' }),
    Object.freeze({ zone: 'sails', materialKey: 'fabric' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'sock_windmill_chute', kind: 'loading_chute', offsetM: Object.freeze([-1.9, 0.45, 0.9]) }),
  ]),
  awningClearanceM: 2.2,
});

function hash3(x, y, z, seed = 61) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam guaranteed solid at LOD0 and LOD1 when r >= 0.9. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 2.0));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.2) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    const ir = Math.ceil(r + 0.3);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.16 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
            g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  return {
    fieldstone: paint('ashlar', 0x9b9282, { plane: 'xy', courseH: 5, blockW: 9, mortar: true, variance: 0.12 }),
    fieldstoneWarm: paint('ashlar', 0xa99b84, { plane: 'zy', courseH: 5, blockW: 9, mortar: true, variance: 0.11 }),
    baseStone: paint('ashlar', 0x777064, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.12 }),
    ashlar: paint('ashlar', 0xc9b89c, { plane: 'xy', courseH: 5, blockW: 8, mortar: true, variance: 0.06 }),
    flagstone: paint('ashlar', 0xa89b85, { plane: 'xz', blockW: 7, blockD: 7, mortar: true, variance: 0.09 }),
    oak: paint('timber', 0x5c3c22, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    oakSide: paint('timber', 0x4f331c, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }),
    cedar: paint('timber', 0x875c34, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb68b58, { variance: 0.08 }),
    shingleCap: paint('tile', 0x624c3b, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.09 }),
    siloTile: paint('tile', 0xa84e34, { plane: 'xz', courseH: 3, blockW: 5, variance: 0.09 }),
    canvas: paint('plaster', 0xe6dcc4, { plane: 'xy', variance: 0.07 }),
    canvasHem: paint('plaster', 0xc9b590, { plane: 'xy', variance: 0.08 }),
    burlap: paint('thatch', 0xb5955d, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    straw: paint('thatch', 0xd1b15a, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.09 }),
    iron: paint('metal', 0x353b42, { variance: 0.08 }),
    brass: paint('metal', 0xcd9d3f, { variance: 0.06 }),
    soil: paint('plaster', 0x6c5942, { plane: 'xz', variance: 0.11 }),
    moss: (x, y, z) => (hash3(x, y, z, 37) > 0.45 ? 0x4c7131 : 0x628538),
    lanternGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffba4d : 0xffe492),
  };
}

/** Tapered plump burlap flour sack grounded cleanly on a base Y. */
function buildGrainSack(g, cx, y0, cz, rx, h, rz, pal) {
  for (let y = 0; y <= h; y += 1) {
    const t = y / h;
    const scale = t < 0.75 ? 0.92 + Math.sin(t * Math.PI) * 0.18 : Math.max(0.32, 1.0 - (t - 0.75) * 2.8);
    const rrX = rx * scale;
    const rrZ = rz * scale;
    for (let dx = -Math.ceil(rrX + 1); dx <= Math.ceil(rrX + 1); dx += 1) {
      for (let dz = -Math.ceil(rrZ + 1); dz <= Math.ceil(rrZ + 1); dz += 1) {
        if ((dx * dx) / (rrX * rrX + 0.1) + (dz * dz) / (rrZ * rrZ + 0.1) <= 1.05) {
          const isTie = y === h - 2;
          g.set(cx + dx, y0 + y, cz + dz, isTie ? pal.cedar(cx + dx, y0 + y, cz + dz) : pal.burlap(cx + dx, y0 + y, cz + dz), isTie ? 'timber' : 'fabric');
        }
      }
    }
  }
}

/** Build one latticed canvas-draped windmill sail arm guaranteed unbroken at LOD1 (`r >= 0.95` struts). */
function buildSailArm(g, hubX, hubY, hubZ, angleRad, length, pal) {
  const ux = Math.cos(angleRad);
  const uy = Math.sin(angleRad);
  // Perpendicular vector pointing to trailing lattice side
  const px = -uy;
  const py = ux;

  const pStart = [hubX, hubY, hubZ];
  const pEnd = [hubX + ux * length, hubY + uy * length, hubZ];

  // Heavy tapered central timber sail stock (r = 1.45 -> 1.15)
  drawBeam(g, pStart, pEnd, 1.45, 1.15, pal.oak, 'timber');
  // Iron root bracket strap gripping stock near hub
  drawBeam(
    g,
    [hubX + ux * 4, hubY + uy * 4, hubZ],
    [hubX + ux * 9, hubY + uy * 9, hubZ],
    1.6,
    1.5,
    pal.iron,
    'iron'
  );

  // Lattice begins at r = 11..length (clears tower gallery collar!)
  const l0 = 12;
  const wLead = -3.6;  // narrow leading wind-board strip
  const wTrail = 12.2; // wide trailing latticed sail canvas side

  // Outer longitudinal edge rails (r = 1.05 guarantees unbroken LOD1!)
  drawBeam(
    g,
    [hubX + ux * l0 + px * wLead, hubY + uy * l0 + py * wLead, hubZ],
    [hubX + ux * length + px * wLead, hubY + uy * length + py * wLead, hubZ],
    1.0,
    0.95,
    pal.cedar,
    'timber'
  );
  drawBeam(
    g,
    [hubX + ux * l0 + px * wTrail, hubY + uy * l0 + py * wTrail, hubZ],
    [hubX + ux * length + px * wTrail, hubY + uy * length + py * wTrail, hubZ],
    1.05,
    0.95,
    pal.cedar,
    'timber'
  );
  // Middle lattice spine stringer
  drawBeam(
    g,
    [hubX + ux * l0 + px * 5.2, hubY + uy * l0 + py * 5.2, hubZ],
    [hubX + ux * length + px * 5.2, hubY + uy * length + py * 5.2, hubZ],
    0.95,
    0.9,
    pal.cedar,
    'timber'
  );

  // Transverse lattice sail bars every 7.5 voxels (r = 0.95 guarantees solid 2x2x2 survival at LOD1!)
  for (let s = l0; s <= length; s += 7.5) {
    const t0 = [hubX + ux * s + px * wLead, hubY + uy * s + py * wLead, hubZ];
    const t1 = [hubX + ux * s + px * wTrail, hubY + uy * s + py * wTrail, hubZ];
    drawBeam(g, t0, t1, 0.98, 0.95, pal.cedar, 'timber');
  }
  // Tip bar
  drawBeam(
    g,
    [hubX + ux * length + px * wLead, hubY + uy * length + py * wLead, hubZ],
    [hubX + ux * length + px * wTrail, hubY + uy * length + py * wTrail, hubZ],
    1.0,
    1.0,
    pal.cedar,
    'timber'
  );

  // Billowing heavy cream sail canvas laced across trailing lattice (z = hubZ+1..hubZ+2 -> 2 vox thick!)
  const sailSamples = Math.ceil((length - l0) * 1.6);
  const wSamples = 18;
  for (let i = 0; i <= sailSamples; i += 1) {
    const s = l0 + 1 + ((length - l0 - 2) * i) / sailSamples;
    for (let j = 0; j <= wSamples; j += 1) {
      const f = j / wSamples;
      const w = 1.4 + f * (wTrail - 2.0);
      // Gentle aerodynamic wind-belly curve & hem striping
      const billow = Math.round(Math.sin(f * Math.PI) * 1.3);
      const sx = Math.round(hubX + ux * s + px * w);
      const sy = Math.round(hubY + uy * s + py * w);
      const isHem = f < 0.09 || f > 0.91 || i <= 2 || i >= sailSamples - 2;
      const col = isHem ? pal.canvasHem : pal.canvas;
      for (const dz of [1, 2]) {
        const sz = hubZ + dz + (billow > 0 && f > 0.25 && f < 0.8 ? 0 : 0);
        if (g.inBounds(sx, sy, sz)) {
          g.set(sx, sy, sz, col(sx, sy, sz), 'fabric');
          if (g.inBounds(sx, sy, hubZ + 1)) g.set(sx, sy, hubZ + 1, col(sx, sy, hubZ + 1), 'fabric');
        }
      }
      // Subtle 3D cloth pocket on central wind belly
      if (billow >= 1 && g.inBounds(sx, sy, hubZ + 3)) {
        g.set(sx, sy, hubZ + 3, pal.canvas(sx, sy, hubZ + 3), 'fabric');
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const cx = 69; // Main tower shifted slightly east (+X) to fit silo wing cleanly
  const cz = 59;
  const eaveY = 108;

  // Tower outer radius profile (entasis taper from battered base skirt to gallery neck)
  const towerRadius = (y) => {
    if (y <= 14) return 38 - (y / 14) * 5.0; // flared stone skirt 38 -> 33
    const t = Math.min(1, (y - 14) / (eaveY - 14));
    return 33 - t * 8.5 - Math.sin(t * Math.PI) * 1.0; // graceful taper 33 -> 24.5
  };

  // 1. Grounded alluvial earth & flagstone farmyard base pad (y = 0..2, guarantees zero LOD1 gaps!)
  for (let z = 12; z <= 106; z += 1) {
    for (let x = 10; x <= 112; x += 1) {
      const dTower = Math.hypot(x - cx, z - cz);
      const dSilo = Math.hypot(x - 30, z - 56);
      const dApron = Math.hypot((x - 58) * 0.72, z - 88);
      if (dTower > 42 && dSilo > 22 && dApron > 21) continue;
      for (let y = 0; y <= 1; y += 1) {
        const isStone = y === 1 && (dTower <= 40 || (x >= 44 && x <= 78 && z >= 82 && z <= 101));
        g.set(x, y, z, isStone ? pal.flagstone(x, y, z) : pal.soil(x, y, z), isStone ? 'ashlar' : 'soil');
      }
      if (hash3(x, 2, z, 19) > 0.86 && dTower > 36 && dSilo > 18) {
        g.set(x, 2, z, pal.moss(x, 2, z), 'foliage');
      }
    }
  }

  // 2. Tapered cylindrical fieldstone windmill tower shaft (y = 0..eaveY)
  for (let y = 0; y <= eaveY; y += 1) {
    const rOut = towerRadius(y);
    const rIn = Math.max(0, rOut - 6.5);
    for (let dx = -40; dx <= 40; dx += 1) {
      for (let dz = -40; dz <= 40; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut + 0.15) continue;
        // Solid plinth base y <= 6, hollow shell above for recessed window depth
        if (y > 6 && d < rIn) continue;
        const wx = cx + dx;
        const wz = cz + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        if (y <= 15) {
          g.set(wx, y, wz, pal.baseStone(wx, y, wz), 'stone');
        } else {
          const isBand = y === 42 || y === 76;
          const col = isBand ? pal.ashlar : (Math.abs(dx) > Math.abs(dz) ? pal.fieldstoneWarm : pal.fieldstone);
          g.set(wx, y, wz, col(wx, y, wz), isBand ? 'ashlar' : 'stone');
        }
      }
    }
  }
  // Subtle green moss climbing the shaded base plinth skirt
  for (let y = 1; y <= 14; y += 1) {
    const rOut = towerRadius(y);
    for (let a = 0; a < 48; a += 1) {
      const ang = (a / 48) * Math.PI * 2;
      if (ang > 0.3 && ang < 2.2) continue; // keep front door clean
      if (hash3(a, y, 7, 73) > 0.68) {
        const mx = Math.round(cx + Math.cos(ang) * rOut);
        const mz = Math.round(cz + Math.sin(ang) * rOut);
        if (g.inBounds(mx, y, mz)) g.set(mx, y, mz, pal.moss(mx, y, mz), 'foliage');
      }
    }
  }

  // 3. Arched oak entry doorway facing front (+Z, offset slightly east at x = cx + 3)
  const doorX = cx;
  const doorZ = cz + 31;
  for (let dx = -10; dx <= 10; dx += 1) {
    const archTop = 29 + Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.72);
    // Stone threshold jambs & voussoirs protruding cleanly from curved tower face
    for (let y = 2; y <= archTop + 3; y += 1) {
      const isArch = y > archTop;
      const isJamb = Math.abs(dx) >= 8;
      if (isArch || isJamb) {
        g.box(doorX + dx, y, doorZ - 4, doorX + dx, y, doorZ + 5, pal.ashlar, 'ashlar');
      }
    }
    if (Math.abs(dx) <= 7) {
      g.clearBox(doorX + dx, 3, doorZ - 6, doorX + dx, archTop, doorZ + 6);
      for (let y = 3; y <= archTop; y += 1) {
        const isStrap = y === 12 || y === 24;
        g.set(doorX + dx, y, doorZ - 1, isStrap ? pal.iron(doorX + dx, y, doorZ) : pal.oak(doorX + dx, y, doorZ), isStrap ? 'iron' : 'timber');
        g.set(doorX + dx, y, doorZ - 2, pal.oak(doorX + dx, y, doorZ - 2), 'timber');
      }
    }
  }
  // Stone doorway threshold steps grounded cleanly at y = 0..4
  g.box(doorX - 11, 0, doorZ + 3, doorX + 11, 3, doorZ + 9, pal.ashlar, 'ashlar');
  g.box(doorX - 13, 0, doorZ + 9, doorX + 13, 2, doorZ + 14, pal.flagstone, 'ashlar');
  // Brass ring pull & projecting oak rain hood + hanging storm lantern
  g.box(doorX + 4, 15, doorZ, doorX + 6, 17, doorZ + 1, pal.brass, 'brass');
  g.box(doorX - 12, archTopSafe(0), doorZ + 1, doorX + 12, archTopSafe(3), doorZ + 9, pal.oak, 'timber');
  g.box(doorX - 13, archTopSafe(3), doorZ + 2, doorX + 13, archTopSafe(4), doorZ + 10, pal.shingleCap, 'tile');
  drawBeam(g, [doorX + 9, 36, doorZ + 8], [doorX + 9, 28, doorZ + 8], 0.9, 0.9, pal.iron, 'iron');
  g.box(doorX + 7, 27, doorZ + 6, doorX + 11, 28, doorZ + 10, pal.iron, 'iron');
  g.box(doorX + 8, 22, doorZ + 7, doorX + 10, 26, doorZ + 9, pal.lanternGlow, 'emissive_rune');
  g.box(doorX + 7, 21, doorZ + 6, doorX + 11, 21, doorZ + 10, pal.iron, 'iron');

  // 4. Staggered recessed mullioned amber loft windows climbing tower faces
  const windows = [
    { ang: 0.0, y0: 50, h: 16 },     // +X
    { ang: Math.PI / 2, y0: 58, h: 16 }, // +Z
    { ang: Math.PI, y0: 84, h: 14 }, // -X
    { ang: 0.25, y0: 84, h: 14 },    // +X upper
    { ang: -Math.PI / 2, y0: 50, h: 16 }, // -Z rear
  ];
  for (const w of windows) {
    const r = towerRadius(w.y0 + w.h / 2);
    const nx = Math.cos(w.ang);
    const nz = Math.sin(w.ang);
    const wx = Math.round(cx + nx * (r - 1));
    const wz = Math.round(cz + nz * (r - 1));
    const tx = -nz;
    const tz = nx;
    // Limestone sill & lintel
    drawBeam(g, [wx - tx * 6, w.y0 - 1, wz - tz * 6], [wx + tx * 6, w.y0 - 1, wz + tz * 6], 1.7, 1.7, pal.ashlar, 'ashlar');
    drawBeam(g, [wx - tx * 6, w.y0 + w.h + 1, wz - tz * 6], [wx + tx * 6, w.y0 + w.h + 1, wz + tz * 6], 1.7, 1.7, pal.ashlar, 'ashlar');
    for (let y = w.y0; y <= w.y0 + w.h; y += 1) {
      for (let s = -5; s <= 5; s += 1) {
        const px = Math.round(wx + tx * s);
        const pz = Math.round(wz + tz * s);
        const isFrame = Math.abs(s) >= 4;
        const isMullion = s === 0 || y === w.y0 + Math.floor(w.h / 2);
        if (isFrame) {
          g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, pal.oak, 'timber');
        } else {
          // Recessed glowing window behind flush mullion
          const gx = Math.round(px - nx * 2);
          const gz = Math.round(pz - nz * 2);
          g.set(gx, y, gz, pal.lanternGlow(gx, y, gz), 'emissive_rune');
          g.set(Math.round(px - nx), y, Math.round(pz - nz), pal.lanternGlow(px, y, pz), 'emissive_rune');
          if (isMullion) g.set(px, y, pz, pal.oak(px, y, pz), 'timber');
        }
      }
    }
  }

  // 5. Corbeled ashlar gallery collar & revolving boat-shaped timber shingle cap (y = 104..139)
  for (let y = eaveY - 4; y <= eaveY + 6; y += 1) {
    const r = y < eaveY ? 25.5 + (y - (eaveY - 4)) * 1.15 : y <= eaveY + 2 ? 29.8 : 27.2;
    for (let dx = -31; dx <= 31; dx += 1) {
      for (let dz = -31; dz <= 31; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15 && (y <= eaveY + 2 || d >= 21)) {
          const isCurb = y >= eaveY + 2;
          g.set(cx + dx, y, cz + dz, isCurb ? pal.oak(cx + dx, y, cz + dz) : pal.ashlar(cx + dx, y, cz + dz), isCurb ? 'timber' : 'ashlar');
        }
      }
    }
  }
  // Boat-shaped / ogee shingled cap (y = 113..139)
  for (let y = eaveY + 5; y <= 140; y += 1) {
    const t = (y - (eaveY + 5)) / (140 - (eaveY + 5));
    const rx = Math.max(1, 26.8 * Math.sqrt(Math.max(0, 1 - t * t)));
    const rz = Math.max(2, 29.5 * (1 - 0.55 * t) * Math.sqrt(Math.max(0, 1 - t * t * 0.92)));
    for (let dx = -Math.ceil(rx + 1); dx <= Math.ceil(rx + 1); dx += 1) {
      for (let dz = -Math.ceil(rz + 1); dz <= Math.ceil(rz + 1); dz += 1) {
        if ((dx * dx) / (rx * rx + 0.1) + (dz * dz) / (rz * rz + 0.1) <= 1.02) {
          const isRib = t < 0.85 && Math.abs(Math.floor(dx) % 8) === 0;
          g.set(cx + dx, y, cz + dz, isRib ? pal.oak(cx + dx, y, cz + dz) : pal.shingleCap(cx + dx, y, cz + dz), isRib ? 'timber' : 'tile');
        }
      }
    }
  }
  // Decorative cap gable front cheek housing windshaft nose (+Z)
  g.box(cx - 10, 114, cz + 20, cx + 10, 129, cz + 30, pal.oak, 'timber');
  g.box(cx - 12, 128, cz + 22, cx + 12, 131, cz + 32, pal.shingleCap, 'tile');
  // Brass weathervane finial spire crowning cap apex
  g.box(cx - 1, 139, cz - 1, cx + 1, 147, cz + 1, pal.brass, 'brass');
  g.box(cx - 3, 142, cz - 1, cx + 3, 143, cz + 1, pal.brass, 'brass');

  // 6. Rear oak tailpole A-frame bracing (anchored cleanly into stone base ring!)
  drawBeam(g, [cx, 116, cz - 26], [cx, 10, cz - 46], 1.7, 1.5, pal.oakSide, 'timber');
  drawBeam(g, [cx - 13, 115, cz - 22], [cx - 14, 14, cz - 44], 1.25, 1.15, pal.oakSide, 'timber');
  drawBeam(g, [cx + 13, 115, cz - 22], [cx + 14, 14, cz - 44], 1.25, 1.15, pal.oakSide, 'timber');
  drawBeam(g, [cx - 14, 62, cz - 33], [cx + 14, 62, cz - 33], 1.1, 1.1, pal.oak, 'timber');
  drawBeam(g, [cx - 14, 30, cz - 40], [cx + 14, 30, cz - 40], 1.1, 1.1, pal.oak, 'timber');
  // Anchor stone curb post receiving tailpole wheel at y = 0..15
  g.box(cx - 17, 0, cz - 48, cx + 17, 4, cz - 41, pal.flagstone, 'ashlar');
  g.box(cx - 4, 4, cz - 48, cx + 4, 14, cz - 43, pal.oak, 'timber');

  // 7. Heavy horizontal windshaft hub & FOUR diagonal latticed canvas-draped sail arms!
  const hubY = 120;
  const hubZ = cz + 38;
  // Windshaft projecting cleanly from cap front out to hubZ
  for (let z = cz + 20; z <= hubZ + 4; z += 1) {
    const r = z >= hubZ - 3 ? 4.4 : 3.2;
    const isIron = z === hubZ - 2 || z === hubZ + 3;
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dy = -5; dy <= 5; dy += 1) {
        if (Math.hypot(dx, dy) <= r) {
          g.set(cx + dx, hubY + dy, z, isIron ? pal.iron(cx + dx, hubY + dy, z) : pal.oak(cx + dx, hubY + dy, z), isIron ? 'iron' : 'timber');
        }
      }
    }
  }
  // Brass nose cap on windshaft hub
  g.box(cx - 2, hubY - 2, hubZ + 4, cx + 2, hubY + 2, hubZ + 6, pal.brass, 'brass');

  // Four 6-connected diagonal sail arms tilted 26 deg so silhouette is iconic & fits <= 8.4m height!
  const tiltRad = (28 * Math.PI) / 180;
  const sailLength = 51; // max y ~= 120 + 51*cos(28°) = 165 (8.30m!)
  for (let i = 0; i < 4; i += 1) {
    buildSailArm(g, cx, hubY, hubZ + (i % 2 === 0 ? -1 : 1), tiltRad + (i * Math.PI) / 2, sailLength, pal);
  }

  // 8. Attached round fieldstone grain silo annex (-X side) + conical terracotta dome + grain chute!
  const sX = 30;
  const sZ = 56;
  const sH = 74;
  for (let y = 0; y <= sH; y += 1) {
    const r = y <= 10 ? 18 : 16.5 - (y / sH) * 1.2;
    for (let dx = -19; dx <= 19; dx += 1) {
      for (let dz = -19; dz <= 19; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15) {
          const isBand = y === 38 || y === sH - 1 || y === sH;
          const col = y <= 10 ? pal.baseStone : isBand ? pal.ashlar : pal.fieldstone;
          g.set(sX + dx, y, sZ + dz, col(sX + dx, y, sZ + dz), isBand ? 'ashlar' : 'stone');
        }
      }
    }
  }
  // Iron tension hoops binding the grain silo barrel
  for (const hy of [24, 52, 68]) {
    const hr = 16.8 - (hy / sH) * 1.2;
    for (let dx = -18; dx <= 18; dx += 1) {
      for (let dz = -18; dz <= 18; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= hr - 0.5 && d <= hr + 0.8) {
          g.set(sX + dx, hy, sZ + dz, pal.iron(sX + dx, hy, sZ + dz), 'iron');
        }
      }
    }
  }
  // Conical terracotta-tile silo dome roof + brass cap
  for (let dy = 0; dy <= 18; dy += 1) {
    const rr = 19.5 * (1 - dy / 18);
    for (let dx = -20; dx <= 20; dx += 1) {
      for (let dz = -20; dz <= 20; dz += 1) {
        if (Math.hypot(dx, dz) <= rr + 0.3) {
          g.set(sX + dx, sH + 1 + dy, sZ + dz, dy >= 16 ? pal.brass(sX + dx, sH + 1 + dy, sZ + dz) : pal.siloTile(sX + dx, sH + 1 + dy, sZ + dz), dy >= 16 ? 'brass' : 'tile');
        }
      }
    }
  }
  g.box(sX - 1, sH + 19, sZ - 1, sX + 1, sH + 23, sZ + 1, pal.brass, 'brass');
  // Timber masonry bridge connecting windmill tower to silo
  g.box(sX + 10, 44, sZ - 6, cx - 22, 60, sZ + 6, pal.oak, 'timber');
  g.box(sX + 10, 60, sZ - 7, cx - 22, 63, sZ + 7, pal.siloTile, 'tile');

  // Angled oak grain-sack chute descending from silo front (+Z) onto timber loading platform!
  g.box(sX - 12, 0, sZ + 15, sX + 12, 8, sZ + 31, pal.oak, 'timber');
  g.box(sX - 11, 8, sZ + 15, sX + 11, 9, sZ + 30, pal.endgrain, 'endgrain');
  for (let t = 0; t <= 26; t += 1) {
    const cy = Math.round(48 - t * 1.15);
    const czPos = sZ + 13 + Math.round(t * 0.65);
    g.box(sX - 4, cy, czPos - 2, sX + 4, cy + 2, czPos + 2, pal.cedar, 'timber');
    g.box(sX - 5, cy + 1, czPos - 2, sX - 4, cy + 5, czPos + 2, pal.oak, 'timber');
    g.box(sX + 4, cy + 1, czPos - 2, sX + 5, cy + 5, czPos + 2, pal.oak, 'timber');
  }
  // Plump burlap flour sacks & leaning spare round millstone at base!
  buildGrainSack(g, sX - 4, 9, sZ + 22, 4.2, 10, 3.6, pal);
  buildGrainSack(g, sX + 5, 9, sZ + 21, 4.0, 9, 3.5, pal);
  buildGrainSack(g, doorX - 18, 2, doorZ + 1, 4.2, 10, 3.8, pal);
  buildGrainSack(g, doorX + 18, 2, doorZ + 4, 4.0, 9, 3.5, pal);
  buildGrainSack(g, doorX + 24, 2, doorZ - 3, 3.8, 8, 3.4, pal);

  // Carved spare millstone leaning firmly against east tower wall base
  for (let dy = 0; dy <= 16; dy += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      const d = Math.hypot(dy - 8, dz);
      if (d <= 8.2 && d >= 2.2) {
        g.box(cx + 34, 1 + dy, cz + 6 + dz, cx + 38, 1 + dy, cz + 6 + dz, pal.ashlar, 'ashlar');
      }
    }
  }
  // Small golden wheat straw bundle beside sacks
  g.box(doorX + 19, 2, doorZ - 14, doorX + 29, 7, doorZ - 7, pal.straw, 'thatch');

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function archTopSafe(offset) {
  return 37 + offset;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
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
    frontageSpec,
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
