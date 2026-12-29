/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_giantbat_echo_earbone.js
 * Phase 5 Wave P5A23 - c9_dws_rel_giantbat_echo_earbone (巨蝠回声耳骨遗物 / Giantbat Echo Earbone).
 * Hard-surface micro-voxel Deepwell secret-floor boss relic sculpted at VS = 0.008m:
 * spiral cochlear acoustic earbone fossil mounted on a grounded forged-bronze specimen
 * pedestal (forged_metal) at y = 0, framed by symmetrical twin bat-pinna dark-violet
 * cartilage-bone wing frames and slender dorsal resonance tuning-fork bone needles, with a
 * genuinely hollowed cochlear acoustic chamber carved via g.clear() housing a luminous
 * violet-cyan sonic resonance crystal core (emissive_rune + glass).
 * Pure hard-surface sculpture: zero water, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_dws_rel_giantbat_echo_earbone';
export const id = entryId;

const VS = 0.008;
const DIM_X = 68;
const DIM_Y = 76;
const DIM_Z = 56;

const CX = 34;
const CZ = 28;

const SIZE_M = Object.freeze([0.52, 0.60, 0.42]);

export const spec = Object.freeze({
  id: entryId,
  name: '巨蝠回声耳骨遗物',
  nameEn: 'Giantbat Echo Earbone',
  category: 'small_prop',
  subCategory: 'deepwell_boss_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'boss_relic',
      'deepwell_secret',
      'giantbat_echo_earbone',
      'relic',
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
  category: 'deepwell_boss_relic',
  subcategory: 'giantbat_echo_earbone',
  functionalSlotType: 'boss_relic_trophy',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_giantbat_earbone_inspect',
      kind: 'inspect',
      role: 'inspect_boss_relic',
      actionId: 'collect_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.54 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.26, z: 0.20 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.60 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'plaster';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Forged bronze specimen pedestal & acoustic cradle clamps (brass)
  bronzeAbyss: 0x2b1d12,
  bronzeDeep: 0x4a321c,
  bronzeMid: 0x7a542e,
  bronzeWarm: 0xa67844,
  bronzeRivet: 0xcfa465,
  bronzePatina: 0x3b5952,

  // Fossilized cochlear earbone & tuning-fork needles (matte solid)
  boneCrevice: 0x453b3a,
  boneUmber: 0x706053,
  boneWeathered: 0xa1907a,
  boneParchment: 0xc9bba4,
  boneIvory: 0xe6dcc8,
  boneHighlight: 0xf4eee0,

  // Symmetrical dark-violet bat-pinna cartilage membrane frames (matte solid)
  membraneAbyss: 0x1c1326,
  membraneDeep: 0x2c1d3d,
  membraneMid: 0x422b5c,
  membraneRidge: 0x5c3e7d,
  membraneRim: 0x755299,

  // Violet-cyan sonic crystal sheath (glass)
  crystalViolet: 0x6d28d9,
  crystalOrchid: 0x9333ea,
  crystalTeal: 0x0891b2,
  crystalAqua: 0x38bdf8,

  // Violet-cyan acoustic resonance core & harmonic pulse nodes (emissive_rune)
  runeViolet: 0x7c3aed,
  runeMagenta: 0xa855f7,
  runeCyan: 0x22d3ee,
  runeIce: 0xcffafe,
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

function stampSphere(g, cx, cy, cz, rx, ry, rz, colorEval, mat = MAT_SOLID) {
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

function carveSphere(g, cx, cy, cz, rx, ry, rz) {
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
 * Builds the grounded forged-bronze specimen pedestal (y = 0..10) with four
 * splayed claw feet, chamfered octagonal plinth, acoustic calibration collar,
 * and twin curved cradle arms supporting the cochlear earbone fossil.
 */
function buildBronzePedestal(g, bronzePaint, isLod1) {
  // Strictly flat grounded octagonal base plate & 4 splayed feet at y = 0..1
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const octDist = Math.max(ax / 15.5, az / 13.0, (ax / 15.5 + az / 13.0) * 0.72);
      if (octDist <= 1) {
        const isEdge = octDist > 0.87;
        const c0 = isEdge ? PAL.bronzeAbyss : bronzePaint(CX + dx, 0, CZ + dz);
        setV(g, CX + dx, 0, CZ + dz, c0, MAT_FORGED);
        if (octDist <= 0.94) {
          const c1 = isEdge ? PAL.bronzeDeep : bronzePaint(CX + dx, 1, CZ + dz);
          setV(g, CX + dx, 1, CZ + dz, c1, MAT_FORGED);
        }
      }
    }
  }

  // Four corner bronze claw feet with welded diagonal struts at y = 0..2
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let step = 0; step <= 8; step += 1) {
        const u = step / 8;
        const bx = CX + sx * (8.5 + u * 6.0);
        const bz = CZ + sz * (6.8 + u * 4.7);
        stampSphere(g, bx, 0.8 + (1 - u) * 1.1, bz, 1.5, 1.1, 1.5, PAL.bronzeMid, MAT_FORGED);
        setV(g, bx, 0, bz, PAL.bronzeAbyss, MAT_FORGED);
      }
      const fx = CX + sx * 14.5;
      const fz = CZ + sz * 11.5;
      stampSphere(g, fx, 0.8, fz, 2.8, 1.2, 2.6, PAL.bronzeDeep, MAT_FORGED);
      setV(g, fx + sx * 1, 0, fz + sz * 1, PAL.bronzeAbyss, MAT_FORGED);
      if (!isLod1) {
        setV(g, fx, 2, fz, PAL.bronzeRivet, MAT_FORGED);
      }
    }
  }

  // Stepped chamfered plinth tiers (y = 2..6) with dark verdigris-patina molding groove
  const tiers = [
    { y: 2, rx: 14.2, rz: 11.4, groove: false },
    { y: 3, rx: 12.6, rz: 10.0, groove: true },
    { y: 4, rx: 13.2, rz: 10.6, groove: false },
    { y: 5, rx: 11.4, rz: 9.0, groove: false },
    { y: 6, rx: 9.6, rz: 7.6, groove: true },
  ];
  for (const tier of tiers) {
    const xSpan = Math.ceil(tier.rx) + 1;
    const zSpan = Math.ceil(tier.rz) + 1;
    for (let dz = -zSpan; dz <= zSpan; dz += 1) {
      for (let dx = -xSpan; dx <= xSpan; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const oct = Math.max(ax / tier.rx, az / tier.rz, (ax / tier.rx + az / tier.rz) * 0.72);
        if (oct <= 1) {
          const isRim = oct > 0.84;
          let col = bronzePaint(CX + dx, tier.y, CZ + dz);
          if (tier.groove && isRim) {
            col = ((dx + dz) & 3) === 0 ? PAL.bronzePatina : PAL.bronzeAbyss;
          } else if (isRim && tier.y === 4) {
            col = PAL.bronzeWarm;
          }
          setV(g, CX + dx, tier.y, CZ + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // Front specimen bronze nameplate plaque (+Z face, y = 2..4)
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let py = 2; py <= 4; py += 1) {
      const col = py === 3 && Math.abs(dx) <= 3 ? PAL.bronzeRivet : PAL.bronzeWarm;
      setV(g, CX + dx, py, CZ + 11, col, MAT_FORGED);
    }
  }

  // Central fluted specimen stem rising from y = 6 to y = 15
  for (let py = 6; py <= 15; py += 1) {
    const t = (py - 6) / 9;
    const r = 4.2 - 1.2 * Math.sin(t * Math.PI) + (py === 10 || py === 15 ? 1.1 : 0);
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isCollar = py === 10 || py === 15;
          const col = isCollar
            ? (d > r - 1.1 ? PAL.bronzeRivet : PAL.bronzeWarm)
            : bronzePaint(CX + dx, py, CZ + dz);
          setV(g, CX + dx, py, CZ + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // Twin curved bronze specimen cradle arms hugging the lower cochlear shell
  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [CX + side * 4.5, 11, CZ],
        [CX + side * 11.5, 14, CZ + 0.5],
        [CX + side * 15.5, 21, CZ + 1.5],
        [CX + side * 15.0, 27, CZ + 2.0],
      ],
      PAL.bronzeMid,
      1.35,
      MAT_FORGED
    );
    // Clamping jaw tip at y = 27
    stampSphere(g, CX + side * 14.5, 27.5, CZ + 2.0, 1.7, 1.5, 2.0, PAL.bronzeWarm, MAT_FORGED);
    if (!isLod1) {
      setV(g, CX + side * 15.5, 27.5, CZ + 3.2, PAL.bronzeRivet, MAT_FORGED);
      setV(g, CX + side * 11.8, 14.5, CZ + 1.8, PAL.bronzeRivet, MAT_FORGED);
    }
  }

  // Rear stabilizer bronze strut bracing the back of the cochlear fossil
  strand(
    g,
    [
      [CX, 11, CZ - 4],
      [CX, 16, CZ - 9],
      [CX, 24, CZ - 8],
      [CX, 30, CZ - 5],
    ],
    PAL.bronzeDeep,
    1.25,
    MAT_FORGED
  );
}

/**
 * Sculpts the spiral cochlear acoustic earbone fossil centered around (CX, 31, CZ),
 * genuinely hollows its logarithmic spiral chamber via g.clear(), and embeds the
 * luminous violet-cyan sonic crystal core inside the open resonance cavity.
 */
function buildCochlearEarboneAndCore(g, bonePaint, isLod1) {
  const centerY = 31.5;
  const spiralSamples = isLod1 ? 110 : 175;
  const maxTheta = Math.PI * 3.85; // nearly 2 full sweeping spiral turns

  // 1. Sculpt solid outer fossilized cochlear shell with transverse acoustic growth ribs
  for (let i = 0; i <= spiralSamples; i += 1) {
    const u = i / spiralSamples; // 0 = inner eye, 1 = wide outer acoustic horn aperture
    const theta = u * maxTheta - 0.55;
    const radial = 2.6 + 13.6 * Math.pow(u, 1.18);
    const sx = CX + Math.cos(theta) * radial;
    const sy = centerY + Math.sin(theta) * radial * 1.04;
    const sz = CZ - 4.2 + u * 7.6; // funnels forward toward +Z

    // Tube cross-section radius swells smoothly toward the acoustic bell mouth
    const ribPulse = 1 + 0.14 * Math.sin(u * Math.PI * 22);
    const tubeR = (2.1 + 4.9 * Math.pow(u, 1.15)) * ribPulse;
    const tubeZ = (2.2 + 4.4 * Math.pow(u, 1.1)) * ribPulse;

    const colorFn = (x, y, z) => {
      const base = bonePaint(x, y, z);
      if (ribPulse > 1.07 && z > sz + tubeZ * 0.25) return PAL.boneIvory;
      if (ribPulse < 0.92) return PAL.boneUmber;
      if (u > 0.88 && z > sz + tubeZ * 0.35) return PAL.boneHighlight;
      return base;
    };
    stampSphere(g, sx, sy, sz, tubeR, tubeR, tubeZ, colorFn, MAT_SOLID);
  }

  // 2. Sculpt flared outer acoustic horn rim lip around the mouth of the cochlea
  const mouthTheta = maxTheta - 0.55;
  const mouthR = 2.6 + 13.6;
  const mx = CX + Math.cos(mouthTheta) * mouthR;
  const my = centerY + Math.sin(mouthTheta) * mouthR * 1.04;
  const mz = CZ + 3.8;
  for (let k = 0; k < 32; k += 1) {
    const a = (k / 32) * Math.PI * 2;
    const lx = mx + Math.cos(a) * 6.8;
    const ly = my + Math.sin(a) * 6.8;
    const lz = mz + 1.8 + 0.7 * Math.cos(a * 3);
    stampSphere(g, lx, ly, lz, 1.5, 1.5, 1.5, k % 2 === 0 ? PAL.boneIvory : PAL.boneParchment, MAT_SOLID);
  }

  // 3. Genuinely hollow out the spiral cochlear chamber & resonance cavity via g.clear()
  const carveSamples = isLod1 ? 84 : 135;
  for (let i = 10; i <= carveSamples; i += 1) {
    const u = i / carveSamples;
    const theta = u * maxTheta - 0.55;
    const radial = 2.6 + 13.6 * Math.pow(u, 1.18);
    const sx = CX + Math.cos(theta) * radial;
    const sy = centerY + Math.sin(theta) * radial * 1.04;
    const sz = CZ - 2.6 + u * 8.4; // shifted +Z to carve open front acoustic channel
    const boreR = 1.2 + 3.4 * Math.pow(u, 1.18);
    const boreZ = 1.6 + 3.8 * Math.pow(u, 1.12);
    carveSphere(g, sx, sy, sz, boreR, boreR, boreZ);
  }

  // Carve a deep central circular resonance crucible at the eye of the cochlea (+Z face)
  carveSphere(g, CX, centerY, CZ + 2.8, 6.2, 6.2, 5.2);

  // Dark mineralized inner acoustic chamber shadow lining on the back wall
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.4) {
        const isMem = d < 3.0;
        const col = isMem ? PAL.membraneAbyss : PAL.boneCrevice;
        setV(g, CX + dx, centerY + dy, CZ - 2, col, isMem ? 'silk' : MAT_SOLID);
      }
    }
  }

  // Fine interior acoustic bony septa ridges inside the spiral lip (LOD0 only)
  if (!isLod1) {
    for (let k = 0; k < 10; k += 1) {
      const a = (k / 10) * Math.PI * 2;
      strand(
        g,
        [
          [CX + Math.cos(a) * 5.6, centerY + Math.sin(a) * 5.6, CZ + 0.5],
          [CX + Math.cos(a) * 3.4, centerY + Math.sin(a) * 3.4, CZ - 1.2],
        ],
        PAL.boneUmber,
        0,
        MAT_SOLID
      );
    }
  }

  // 4. Luminous violet-cyan acoustic resonance crystal core seated inside the hollowed eye
  // Three forged-bronze micro-claws anchoring the crystal core solidly to the cavity wall
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
    strand(
      g,
      [
        [CX + Math.cos(a) * 6.2, centerY + Math.sin(a) * 6.2, CZ + 1.0],
        [CX + Math.cos(a) * 3.6, centerY + Math.sin(a) * 3.6, CZ + 1.5],
        [CX + Math.cos(a) * 1.8, centerY + Math.sin(a) * 1.8, CZ + 1.2],
      ],
      PAL.bronzeWarm,
      0.55,
      MAT_FORGED
    );
  }

  // Bi-pyramidal violet-cyan emissive core crystal
  for (let dz = -3; dz <= 6; dz += 1) {
    const zNorm = Math.abs(dz - 1.5) / 4.8;
    const rad = Math.max(0.6, 3.6 * (1 - zNorm * 0.85));
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.72);
        if (oct <= rad) {
          let col = PAL.runeViolet;
          let mat = MAT_EMISSIVE;
          if (oct <= rad * 0.42 && dz >= 0 && dz <= 4) {
            col = PAL.runeIce;
          } else if (oct <= rad * 0.72) {
            col = dz >= 1 ? PAL.runeCyan : PAL.runeMagenta;
          } else if (dz >= 3) {
            col = PAL.crystalAqua;
            mat = MAT_CRYSTAL;
          } else {
            col = PAL.crystalViolet;
            mat = MAT_CRYSTAL;
          }
          setV(g, CX + dx, centerY + dy, CZ + dz, col, mat);
        }
      }
    }
  }

  // Secondary harmonic crystal prisms radiating along the inner spiral channel (LOD0 adds fine shards)
  const shardAngles = isLod1 ? [0.4, 2.5, 4.6] : [0.4, 1.45, 2.5, 3.55, 4.6, 5.65];
  for (let i = 0; i < shardAngles.length; i += 1) {
    const a = shardAngles[i];
    const rBase = 4.6;
    const rTip = isLod1 ? 6.6 : 7.4;
    const col = i % 2 === 0 ? PAL.runeCyan : PAL.runeMagenta;
    strand(
      g,
      [
        [CX + Math.cos(a) * rBase, centerY + Math.sin(a) * rBase, CZ + 0.8],
        [CX + Math.cos(a) * rTip, centerY + Math.sin(a) * rTip, CZ + 2.4],
      ],
      col,
      0.65,
      i % 2 === 0 ? MAT_EMISSIVE : MAT_CRYSTAL
    );
  }
}

/**
 * Builds the symmetrical twin bat-pinna ear-wing dark-violet cartilage membrane
 * frameworks sweeping up and outward from both flanks of the cochlear earbone.
 */
function buildTwinEarWingFrames(g, bonePaint, membranePaint, isLod1) {
  for (const side of [-1, 1]) {
    // 1. Primary outer leading-edge bone arch sweeping up to a pointed bat-ear apex
    const leadPts = [
      [CX + side * 12.0, 26, CZ - 1.5],
      [CX + side * 20.5, 33, CZ - 2.5],
      [CX + side * 27.5, 44, CZ - 1.2],
      [CX + side * 29.5, 56, CZ + 1.0],
      [CX + side * 25.0, 64, CZ + 2.8],
    ];
    strand(g, leadPts, PAL.boneParchment, 1.35, MAT_SOLID);

    // 2. Inner dorsal bone frame rib rising from the upper cochlea to meet the apex
    const innerPts = [
      [CX + side * 9.5, 43, CZ - 0.5],
      [CX + side * 15.5, 52, CZ + 0.6],
      [CX + side * 21.0, 60, CZ + 2.0],
      [CX + side * 25.0, 64, CZ + 2.8],
    ];
    strand(g, innerPts, PAL.boneIvory, 1.1, MAT_SOLID);

    // 3. Lower scalloped trailing-edge cartilage bone rib
    const trailPts = [
      [CX + side * 13.5, 22, CZ - 1.0],
      [CX + side * 21.0, 25, CZ - 2.0],
      [CX + side * 26.5, 32, CZ - 1.8],
      [CX + side * 27.5, 44, CZ - 1.2],
    ];
    strand(g, trailPts, PAL.boneWeathered, 0.95, MAT_SOLID);

    // 4. Taut concave dark-violet acoustic membrane stretched between leading & inner ribs
    const uSteps = isLod1 ? 22 : 34;
    const vSteps = isLod1 ? 14 : 22;
    for (let ui = 1; ui < uSteps; ui += 1) {
      const u = ui / uSteps;
      // Interpolate along inner edge (pA) and outer edge (pB)
      const ax = CX + side * (10.2 + 14.8 * u);
      const ay = 30.0 + 33.5 * Math.pow(u, 0.92);
      const az = CZ - 1.0 + 3.6 * u;

      const bx = CX + side * (13.5 + 16.2 * Math.sin(u * Math.PI * 0.78));
      const by = 24.0 + 40.0 * Math.pow(u, 0.96);
      const bz = CZ - 2.2 + 4.8 * u;

      for (let vi = 0; vi <= vSteps; vi += 1) {
        const v = vi / vSteps;
        const px = ax + (bx - ax) * v;
        const py = ay + (by - ay) * v;
        // Parabolic acoustic dish curvature bowing slightly toward -Z
        const dish = -2.2 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI);
        const pz = az + (bz - az) * v + dish;

        // Transverse antihelix acoustic corrugation bands characteristic of bat pinnae
        const band = Math.sin(u * Math.PI * 10);
        let col = membranePaint(Math.round(px), Math.round(py), Math.round(pz));
        if (band > 0.65 && v > 0.15 && v < 0.85) {
          col = PAL.membraneRidge;
        } else if (v < 0.14 || v > 0.88) {
          col = PAL.membraneDeep;
        } else if (u > 0.82) {
          col = PAL.membraneRim;
        }
        setV(g, px, py, pz, col, 'silk');
        // Second voxel thickness along Z for structural solidity
        setV(g, px, py, pz - 1, PAL.membraneAbyss, 'silk');
      }
    }

    // 5. Fine bony transverse acoustic struts crossing the membrane dish (LOD0 only)
    if (!isLod1) {
      for (const frac of [0.28, 0.52, 0.74]) {
        const x0 = CX + side * (11.0 + 13.5 * frac);
        const y0 = 31.0 + 31.5 * frac;
        const z0 = CZ - 0.8 + 3.2 * frac;
        const x1 = CX + side * (14.5 + 14.8 * Math.sin(frac * Math.PI * 0.78));
        const y1 = 25.0 + 38.0 * frac;
        const z1 = CZ - 2.0 + 4.2 * frac;
        strand(
          g,
          [
            [x0, y0, z0],
            [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5 - 1.2],
            [x1, y1, z1],
          ],
          bonePaint(Math.round(x0), Math.round(y0), Math.round(z0)),
          0,
          MAT_SOLID
        );
      }
    }

    // 6. Forged-bronze root brace clamp locking each ear-wing frame to the cochlea
    stampSphere(g, CX + side * 12.2, 26.5, CZ - 1.2, 2.0, 1.8, 2.0, PAL.bronzeWarm, MAT_FORGED);
    if (!isLod1) {
      setV(g, CX + side * 12.5, 27.0, CZ + 0.6, PAL.bronzeRivet, MAT_FORGED);
    }
  }
}

/**
 * Sculpts the delicate dorsal resonance tuning-fork bone needles crowning the
 * earbone fossil, tipped with luminous violet-cyan harmonic nodes.
 */
function buildTuningForkNeedles(g, isLod1) {
  // Bronze acoustic ferrule collar seated on the top crest of the cochlea (y = 46..49)
  stampSphere(g, CX, 47.5, CZ + 0.5, 3.2, 1.8, 2.8, PAL.bronzeMid, MAT_FORGED);
  stampSphere(g, CX, 49.0, CZ + 0.5, 2.3, 1.2, 2.1, PAL.bronzeWarm, MAT_FORGED);

  // Central stem of the resonance bone tuning fork
  strand(
    g,
    [
      [CX, 48, CZ + 0.5],
      [CX, 54, CZ + 0.8],
    ],
    PAL.boneIvory,
    0.85,
    MAT_SOLID
  );

  // Symmetrical twin tuning-fork bone prongs rising cleanly to y = 71
  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [CX, 54, CZ + 0.8],
        [CX + side * 3.8, 56.5, CZ + 1.0],
        [CX + side * 4.4, 63.0, CZ + 1.2],
        [CX + side * 4.2, 70.5, CZ + 1.4],
      ],
      PAL.boneIvory,
      0.55,
      MAT_SOLID
    );
    // Glowing cyan-violet harmonic resonance bead at each fork tip
    setV(g, CX + side * 4.2, 71, CZ + 1.4, PAL.runeCyan, MAT_EMISSIVE);
    setV(g, CX + side * 4.2, 72, CZ + 1.4, PAL.runeIce, MAT_EMISSIVE);

    // Fine bronze harmonic damper rings along the prongs (LOD0 only)
    if (!isLod1) {
      for (const ry of [60, 66]) {
        setV(g, CX + side * 4.3, ry, CZ + 1.2, PAL.bronzeRivet, MAT_FORGED);
        setV(g, CX + side * 4.3, ry, CZ + 2.2, PAL.runeViolet, MAT_EMISSIVE);
      }
    }

    // Flanking slender lateral acoustic bone needles angled symmetrically between fork & ear-wings
    strand(
      g,
      [
        [CX + side * 7.5, 45.5, CZ + 0.5],
        [CX + side * 11.2, 53.5, CZ + 1.2],
        [CX + side * 14.0, 62.5, CZ + 2.0],
      ],
      PAL.boneHighlight,
      0,
      MAT_SOLID
    );
    setV(g, CX + side * 14.0, 63, CZ + 2.0, PAL.runeMagenta, MAT_EMISSIVE);
    if (!isLod1) {
      setV(g, CX + side * 11.2, 54, CZ + 1.2, PAL.bronzeWarm, MAT_FORGED);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const bronzePaint = paint('metal', PAL.bronzeMid);
  const bonePaint = paint('ashlar', PAL.boneParchment);
  const membranePaint = paint('silk', PAL.membraneMid);

  buildBronzePedestal(g, bronzePaint, isLod1);
  buildCochlearEarboneAndCore(g, bonePaint, isLod1);
  buildTwinEarWingFrames(g, bonePaint, membranePaint, isLod1);
  buildTuningForkNeedles(g, isLod1);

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
