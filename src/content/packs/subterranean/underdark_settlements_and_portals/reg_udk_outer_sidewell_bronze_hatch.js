/**
 * @file src/content/packs/subterranean/underdark_settlements_and_portals/reg_udk_outer_sidewell_bronze_hatch.js
 * Standardized iconic Outer Side-Well surface access portal (~4.8m x 4.8m x 2.6m tall) representing
 * the 14 sealed deepwell shafts across the overworld.
 * Features circular chamfered basalt collar masonry ring, propped-open bolted verdigris-bronze domed
 * pressure hatch with spoked wheel-lock valve, brass pressure-gauge manifold pipe, rune-etched
 * warning bezel, caged beacon stanchion, and descending iron ladder rungs peeking inside the shaft.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'reg_udk_outer_sidewell_bronze_hatch';
export const VOXEL_SIZE = 0.05;

const DIM_X = 104;
const DIM_Y = 64;
const DIM_Z = 104;
const CX = 52;
const CZ = 52;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'brass',
  'iron',
  'forged_metal',
  'emissive_rune',
  'glass',
  'soil',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sidewell_wheel_valve',
    kind: 'control',
    label: 'Turn Outer Side-Well Wheel-Lock Valve',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 44), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 28, CZ + 18), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 48), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_sidewell_ladder_descend',
    kind: 'portal',
    label: 'Descend Iron Ladder Into Deepwell Shaft',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 42), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 12, CZ - 16), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 46), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_sidewell_pressure_gauge',
    kind: 'clue',
    label: 'Read Brass Pressure-Gauge Manifold',
    approachLocal: Object.freeze({ position: toLocal(CX + 44, 0, CZ), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: toLocal(CX + 38, 22, CZ), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: toLocal(CX + 48, 0, CZ), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'wheel_lock_control',
      kind: 'control',
      socket: 'sock_sidewell_wheel_valve',
      at: Object.freeze([0, 1.4, 0.9]),
    }),
    Object.freeze({
      id: 'deepwell_shaft_portal',
      kind: 'door',
      socket: 'sock_sidewell_ladder_descend',
      at: Object.freeze([0, 0.6, -0.8]),
    }),
    Object.freeze({
      id: 'manifold_gauge_clue',
      kind: 'clue',
      socket: 'sock_sidewell_pressure_gauge',
      at: Object.freeze([1.9, 1.1, 0]),
    }),
  ]),
});

function hash2(x, z, seed = 881) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawPressureGaugeDial(g, gx, gy, gz, facingAxis, facingDir, paints) {
  // Crisp round iron-bezeled dial gauge mounted flush on brass neck
  const rOut = 4.0;
  const rFace = 2.6;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let du = -4; du <= 4; du += 1) {
      const d = Math.hypot(du, dy);
      if (d > rOut) continue;
      const isOuter = d > rFace;
      const isNeedle = !isOuter && ((du === 0 && dy >= 0 && dy <= 2) || (du === 1 && dy === 1));
      const isRedline = !isOuter && du >= 1 && dy >= 1;
      const col = isOuter ? paints.iron : isNeedle ? 0x161820 : isRedline ? UDK_PALETTE.crimsonRuneLamp : 0xede0be;
      const mat = isOuter ? 'iron' : isNeedle ? 'forged_metal' : 'emissive_rune';
      if (facingAxis === 'x') {
        g.set(gx, gy + dy, gz + du, col, mat);
        g.set(gx - facingDir, gy + dy, gz + du, paints.brass, 'brass');
        if (!isOuter) g.set(gx + facingDir, gy + dy, gz + du, 0xbcdbe6, 'glass');
      } else {
        g.set(gx + du, gy + dy, gz, col, mat);
        g.set(gx + du, gy + dy, gz - facingDir, paints.brass, 'brass');
        if (!isOuter) g.set(gx + du, gy + dy, gz + facingDir, 0xbcdbe6, 'glass');
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    basaltXY: paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.10 }),
    basaltXZ: paint('ashlar', UDK_PALETTE.slateWet, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.10 }),
    basaltDark: paint('ashlar', UDK_PALETTE.basaltDeep, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    soil: paint('plaster', 0x3b3530, { plane: 'xz', variance: 0.12 }),
    verdigris: paint('metal', 0x458071, { variance: 0.12 }),
    verdigrisDark: paint('metal', 0x2e5b50, { variance: 0.10 }),
    brass: paint('metal', UDK_PALETTE.agedBronze, { variance: 0.09 }),
    brassBright: paint('metal', 0xd1a14d, { variance: 0.07 }),
    iron: paint('metal', UDK_PALETTE.duergarCastIron, { variance: 0.09 }),
    forged: paint('metal', 0x626b78, { variance: 0.08 }),
  };

  // 1. Octagonal chamfered basalt foundation apron (~4.8m wide, y = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const outerR = y <= 1 ? 47 : y <= 3 ? 45 : 43;
    for (let z = CZ - outerR; z <= CZ + outerR; z += 1) {
      for (let x = CX - outerR; x <= CX + outerR; x += 1) {
        const dx = Math.abs(x - CX);
        const dz = Math.abs(z - CZ);
        const d = Math.hypot(dx, dz);
        if (d > outerR || dx + dz > outerR * 1.36) continue;
        // Hollow interior shaft center floor dark plate (y = 0..1) so ladder & shaft bottom are grounded
        if (y >= 2 && d < 22) continue;
        const isSoilSeam = y === 4 && d > 38 && hash2(x, z, 887) > 0.56;
        if (d < 22) {
          g.set(x, y, z, 0x11131a, 'stone');
        } else if (isSoilSeam) {
          g.set(x, y, z, paints.soil, 'soil');
        } else {
          g.set(x, y, z, y >= 3 ? paints.basaltXZ : paints.basaltDark, y >= 3 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // 4 corner bronze anchor bollards bolted onto outer apron
  for (const [bx, bz] of [[-32, -32], [32, -32], [-32, 32], [32, 32]]) {
    g.box(CX + bx - 2, 4, CZ + bz - 2, CX + bx + 2, 8, CZ + bz + 2, paints.iron, 'iron');
    g.box(CX + bx - 1, 9, CZ + bz - 1, CX + bx + 1, 10, CZ + bz + 1, paints.brassBright, 'brass');
  }

  // 2. Circular chamfered basalt collar masonry ring (y = 4..18, inner R = 22, outer R = 37)
  const collarTopY = 18;
  for (let y = 4; y <= collarTopY; y += 1) {
    // Chamfered inward taper at top rim (y = 15..18) and flared base footing (y = 4..6)
    const outR = y <= 6 ? 38 : y <= 14 ? 36 : 36 - (y - 14) * 1.0;
    const inR = y >= 15 ? 21 : 22;
    for (let z = CZ - 39; z <= CZ + 39; z += 1) {
      for (let x = CX - 39; x <= CX + 39; x += 1) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d < inR || d > outR) continue;
        const ang = Math.atan2(z - CZ, x - CX);
        // Alternating radial stone voussoir joints
        const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
        const isJoint = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 16) - seg - 0.5) > 0.44;
        const isRuneRing = y === 17 && d >= 27.5 && d <= 31.2;
        const isBezelMetal = y === collarTopY && ((d >= 21.0 && d <= 23.2) || (d >= 26.2 && d <= 27.6) || (d >= 31.0 && d <= 32.5));
        if (isBezelMetal) {
          g.set(x, y, z, paints.iron, 'iron');
        } else if (isRuneRing) {
          // Rune-etched warning bezel with alternating glowing amber & crimson glyphs
          const glyphTick = ((Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24)) & 1) === 0;
          if (glyphTick && d > 28.0 && d < 30.6) {
            const runeCol = (seg & 3) === 0 ? UDK_PALETTE.crimsonRuneLamp : UDK_PALETTE.glowLanternAmber;
            g.set(x, y, z, runeCol, 'emissive_rune');
          } else {
            g.set(x, y, z, paints.iron, 'iron');
          }
        } else {
          const stoneFn = isJoint ? paints.basaltDark : (y >= 15 ? paints.basaltXZ : paints.basaltXY);
          g.set(x, y, z, stoneFn, 'ashlar');
        }
      }
    }
  }

  // Subtle recessed dark-iron bezel lip seated on top of masonry ring around shaft
  for (let z = CZ - 26; z <= CZ + 26; z += 1) {
    for (let x = CX - 26; x <= CX + 26; x += 1) {
      const d = Math.hypot(x - CX, z - CZ);
      if (d >= 21.0 && d <= 26.5) {
        g.set(x, collarTopY + 1, z, paints.forged, 'forged_metal');
        // Alternating warning brass bolts along seal ring
        if (d >= 23.5 && d <= 25.0) {
          const ang = Math.atan2(z - CZ, x - CX);
          const tick = Math.abs(Math.sin(ang * 8)) > 0.96;
          if (tick) g.set(x, collarTopY + 2, z, paints.brassBright, 'brass');
        }
      }
    }
  }

  // 3. Descending iron ladder rungs peeking vividly inside the open deepwell shaft!
  const ladZ = CZ - 19;
  for (const sx of [-5, 5]) {
    g.box(CX + sx, 1, ladZ, CX + sx + (sx < 0 ? 1 : -1), collarTopY + 2, ladZ + 1, paints.forged, 'forged_metal');
    // Iron wall anchor brackets tying rails into masonry shaft wall
    for (const by of [5, 11, 17]) {
      g.box(CX + sx, by, CZ - 23, CX + sx, by + 1, ladZ, paints.iron, 'iron');
    }
  }
  for (let ry = 3; ry <= collarTopY - 1; ry += 3) {
    g.box(CX - 5, ry, ladZ, CX + 5, ry, ladZ + 1, paints.brass, 'brass');
  }
  // Subtle eerie cyan deepwell rim aura circling bottom abyss well
  for (let i = 0; i < 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    const gx = Math.round(CX + Math.cos(a) * 19.5);
    const gz = Math.round(CZ + Math.sin(a) * 19.5);
    g.set(gx, 2, gz, lerpColorHex(UDK_PALETTE.glowCyanDeep, UDK_PALETTE.glowCyanBright, 0.35 + 0.25 * Math.sin(a * 3)), 'emissive_rune');
  }

  // 4. Massive hinged verdigris-bronze domed pressure hatch propped open at ~35 deg
  //    anchored squarely into twin rear knuckle hinges at z = CZ - 24, y = collarTopY + 1
  const hingeY = collarTopY + 1;
  const hingeZ = CZ - 24;
  for (const hx of [-11, 11]) {
    g.box(CX + hx - 3, collarTopY - 1, hingeZ - 4, CX + hx + 3, hingeY + 4, hingeZ + 2, paints.forged, 'forged_metal');
    g.box(CX + hx - 4, hingeY + 1, hingeZ - 2, CX + hx + 4, hingeY + 3, hingeZ, paints.brassBright, 'brass');
  }
  // Heavy angled forged-iron ratchet prop struts locking the open hatch at 36 deg
  for (const sx of [-19, 19]) {
    strand(g, [
      [CX + sx, collarTopY, CZ - 8],
      [CX + sx * 0.9, hingeY + 14, CZ - 9],
    ], paints.forged, 1.3, 'forged_metal');
  }

  // Transform helper rotating local hatch-disk coordinates around X-axis hinge line!
  const tiltRad = 0.64; // ~36.7 deg open toward viewer so dome face + interior shaft rungs BOTH read cleanly!
  const cosA = Math.cos(tiltRad);
  const sinA = Math.sin(tiltRad);
  const diskR = 23.0;
  const domeMaxH = 11.0;

  const mapHatch = (lx, ly, lz) => {
    // Local origin: lx=0 at CX, ly=0 at underside hatch rim, lz=0 at hinge edge (extending +lz from 0..2*diskR)
    const ry = ly * cosA + lz * sinA;
    const rz = -ly * sinA + lz * cosA;
    return [
      Math.round(CX + lx),
      Math.round(hingeY + 1 + ry),
      Math.round(hingeZ + rz),
    ];
  };

  for (let lz = 0; lz <= diskR * 2; lz += 0.65) {
    const czLocal = lz - diskR;
    for (let lx = -diskR; lx <= diskR; lx += 0.65) {
      const r = Math.hypot(lx, czLocal);
      if (r > diskR) continue;
      const rNorm = r / diskR;
      const domeH = rNorm > 0.88 ? 2.5 : 2.5 + domeMaxH * Math.sqrt(Math.max(0, 1 - Math.pow(rNorm / 0.88, 2)));
      const ang = Math.atan2(czLocal, lx);
      const isRib = rNorm > 0.14 && rNorm < 0.89 && Math.abs(Math.sin(ang * 4)) < 0.085;
      const isBolt = rNorm >= 0.90 && rNorm <= 0.96 && Math.abs(Math.sin(ang * 8)) > 0.95;

      for (let ly = 0; ly <= domeH + (isRib ? 1.2 : 0) + (isBolt ? 1.6 : 0); ly += 0.8) {
        const [wx, wy, wz] = mapHatch(lx, ly, lz);
        if (ly >= domeH - 0.1 && isBolt) {
          g.set(wx, wy, wz, paints.brassBright, 'brass');
        } else if (isRib && ly >= domeH - 0.6) {
          g.set(wx, wy, wz, paints.brass, 'brass');
        } else if (ly < 1.2) {
          g.set(wx, wy, wz, paints.verdigrisDark, 'brass');
        } else {
          // Aged bronze wear highlights along crown & bolts, rich verdigris patina across dome
          const wear = rNorm < 0.28 || (rNorm > 0.85 && ly > 1.8);
          g.set(wx, wy, wz, wear ? paints.brass : paints.verdigris, 'brass');
        }
      }
    }
  }

  // Spoked wheel-lock valve projecting off the outer crown of the tilted domed pressure hatch
  const axleBase = mapHatch(0, domeMaxH + 2.0, diskR);
  const axleTop = mapHatch(0, domeMaxH + 7.2, diskR);
  strand(g, [axleBase, axleTop], paints.forged, 2.2, 'forged_metal');
  // Continuous solid wheel-lock rim & 6 spokes in hatch-local plane (ly = domeMaxH + 6.4)
  const wY = domeMaxH + 6.4;
  const wR = 9.2;
  const rimPts = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    rimPts.push(mapHatch(Math.cos(a) * wR, wY, diskR + Math.sin(a) * wR));
  }
  strand(g, rimPts, paints.brassBright, 0.9, 'brass');
  for (let sp = 0; sp < 6; sp += 1) {
    const a = (sp / 6) * Math.PI * 2;
    const pEnd = mapHatch(Math.cos(a) * wR, wY, diskR + Math.sin(a) * wR);
    strand(g, [axleTop, pEnd], paints.forged, 0.85, 'forged_metal');
  }
  // Central brass locking hub cap
  const hubP = mapHatch(0, domeMaxH + 7.8, diskR);
  g.box(hubP[0] - 2, hubP[1] - 1, hubP[2] - 2, hubP[0] + 2, hubP[1] + 1, hubP[2] + 2, paints.brassBright, 'brass');

  // 5. Brass pressure-gauge manifold pipe bolted tightly along East (+X) collar edge
  const pipeX = CX + 35;
  // Grounded pipe flange footing
  g.box(pipeX - 3, 4, CZ - 9, pipeX + 3, 6, CZ + 9, paints.iron, 'iron');
  // Twin vertical brass risers into horizontal manifold header
  for (const pz of [CZ - 6, CZ + 6]) {
    strand(g, [[pipeX, 5, pz], [pipeX, 21, pz], [pipeX - 6, 21, pz]], paints.brass, 1.5, 'brass');
    g.box(pipeX - 2, 12, pz - 2, pipeX + 2, 13, pz + 2, paints.brassBright, 'brass');
  }
  // Horizontal manifold trunk + tie-in into collar masonry
  strand(g, [[pipeX, 16, CZ - 9], [pipeX, 16, CZ + 10]], paints.brass, 1.6, 'brass');
  g.box(CX + 29, 13, CZ - 2, pipeX, 15, CZ + 2, paints.iron, 'iron');
  // Two crisp round iron-bezeled pressure gauges (one facing +Z, one facing +X)
  drawPressureGaugeDial(g, pipeX + 1, 24, CZ + 7, 'z', 1, paints);
  drawPressureGaugeDial(g, pipeX + 2, 24, CZ - 6, 'x', 1, paints);
  // Verdigris bleed-off elbow valve pointing downward
  strand(g, [[pipeX, 16, CZ + 10], [pipeX + 2, 16, CZ + 12], [pipeX + 2, 10, CZ + 12]], paints.verdigris, 1.1, 'brass');
  g.box(pipeX + 1, 9, CZ + 11, pipeX + 3, 10, CZ + 13, paints.brassBright, 'brass');

  // 6. West (-X) warning beacon stanchion lantern casting crimson/amber warning glow
  const bx = CX - 38;
  const bz = CZ + 8;
  g.box(bx - 3, 4, bz - 3, bx + 3, 7, bz + 3, paints.basaltDark, 'stone');
  g.box(bx - 1, 7, bz - 1, bx + 1, 30, bz + 1, paints.forged, 'forged_metal');
  g.box(bx - 1, 28, bz - 1, bx + 6, 30, bz + 1, paints.forged, 'forged_metal');
  // Caged rune beacon lantern
  g.box(bx + 4, 24, bz - 2, bx + 8, 25, bz + 2, paints.iron, 'iron');
  g.box(bx + 5, 19, bz - 1, bx + 7, 24, bz + 1, UDK_PALETTE.crimsonRuneLamp, 'emissive_rune');
  g.box(bx + 4, 18, bz - 2, bx + 8, 19, bz + 2, paints.iron, 'iron');
  for (const [ox, oz] of [[4, -2], [8, -2], [4, 2], [8, 2]]) {
    g.box(bx + ox, 19, bz + oz, bx + ox, 24, bz + oz, paints.iron, 'iron');
  }
  g.box(bx + 5, 25, bz - 1, bx + 7, 28, bz + 1, paints.iron, 'iron');

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
