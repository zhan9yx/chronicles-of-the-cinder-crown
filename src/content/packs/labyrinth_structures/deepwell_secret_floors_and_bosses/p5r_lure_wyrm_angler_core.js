/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_lure_wyrm_angler_core.js
 * Phase 5 Wave P5A24 Craft - c9_dws_rel_lure_wyrm_angler_core (诱光蠕虫灯笼核 / Lure Wyrm Angler Core).
 * High-precision hard-surface micro-voxel deepwell secret-floor boss relic sculpted at 1/80m
 * (0.0125m) grain: faceted dark-reef basalt pedestal inlaid with abyssal rune channels and ringed
 * by a forged-bronze and fossil-bone cradle with twin hollowed eyelets (`g.clear()`), an arching
 * segmented wyrm-bone angler stalk banded with forged-bronze collars (`metallic_forged`) and a
 * glowing bioluminescent nerve vein (`emissive_rune`), suspending an open-work bone-and-bronze
 * lantern cage (`g.clear()` carved apertures) cradling a multi-tiered phosphorescent angler core
 * (`emissive_rune` + `translucent_crystal`) flanked by basal abyssal crystal clusters, grounded
 * stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_rel_lure_wyrm_angler_core';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 56;
const DIM_Y = 64;
const DIM_Z = 56;

const CX = 28;
const CZ = 28;

const SIZE_M = Object.freeze([0.425, 0.675, 0.4124]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['boss_relic', 'deepwell_secret', 'lure_wyrm_core', 'angler_lantern', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'boss_relic',
  style: 'deepwell_abyssal_lure',
  portable: true,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Dark-reef basalt plinth tones (stone_basalt)
  basaltVoid: 0x131720,
  basaltDeep: 0x1e2533,
  basaltMid: 0x2e384a,
  basaltEdge: 0x455269,

  // Wyrm fossil bone & chitin stalk/cage tones (bone_antler)
  boneShadow: 0x5c5347,
  boneTaupe: 0x8a7d6a,
  boneIvory: 0xc9bca4,
  boneGleam: 0xede5d3,

  // Forged antique-bronze & abyssal-iron clasp collars (metallic_forged)
  ironDeep: 0x292d36,
  bronzeDark: 0x6b4c28,
  bronzeMid: 0x9e713b,
  bronzeGleam: 0xd4a45c,

  // Bioluminescent phosphorescent lure core & rune grooves (emissive_rune)
  lureTealDeep: 0x0d9488,
  lureAqua: 0x2dd4bf,
  lureAmber: 0xfbbf24,
  lureCoreWhite: 0xfef9c3,

  // Faceted abyssal crystal prism clusters (translucent_crystal)
  crystalDeep: 0x115e59,
  crystalTeal: 0x14b8a6,
  crystalMint: 0x5eead4,
  crystalGleam: 0xccfbf1,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'stone_basalt') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

function evalCubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const u2 = u * u;
  const t2 = t * t;
  return [
    u2 * u * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t2 * t * p3[0],
    u2 * u * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t2 * t * p3[1],
    u2 * u * p0[2] + 3 * u2 * t * p1[2] + 3 * u * t2 * p2[2] + t2 * t * p3[2],
  ];
}

function evalCubicTangent(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const dz = 3 * u * u * (p1[2] - p0[2]) + 6 * u * t * (p2[2] - p1[2]) + 3 * t * t * (p3[2] - p2[2]);
  const len = Math.hypot(dx, dy, dz) || 1;
  return [dx / len, dy / len, dz / len];
}

function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Faceted dark-reef basalt pedestal (y = 0..8) ringed by a forged-bronze & fossil-bone cradle
 * with twin hollowed anchor eyelets (g.clear()) and an inlaid abyssal rune sigil on top.
 */
function buildReefBasaltPedestal(g) {
  for (let y = 0; y <= 8; y++) {
    const t = y / 8;
    const baseRx = 15.5 - t * 3.2;
    const baseRz = 16.5 - t * 3.0;

    for (let x = CX - 17; x <= CX + 17; x++) {
      for (let z = CZ - 18; z <= CZ + 18; z++) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        // Organic hexagonal basalt reef faceting
        const facet = 1.0 + 0.08 * Math.cos(ang * 6) + 0.05 * Math.sin(ang * 3 + y * 0.25);
        const rx = baseRx * facet;
        const rz = baseRz * facet;
        const r2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (r2 > 1.0) continue;

        // Slight chipped reef edge on upper ledges
        const n = hash3(x, y, z);
        if (y >= 6 && r2 > 0.86 && n < 0.28) continue;

        let col;
        if (y === 0) {
          col = PAL.basaltVoid;
        } else if (r2 > 0.82 && y >= 4) {
          col = n > 0.45 ? PAL.basaltEdge : PAL.basaltMid;
        } else {
          col = n > 0.65 ? PAL.basaltMid : n < 0.28 ? PAL.basaltVoid : PAL.basaltDeep;
        }
        setMat(g, x, y, z, col, 'stone_basalt');
      }
    }
  }

  // Glowing abyssal rune sigil inlaid into the front-center basalt surface (y = 8) directly below the lure
  const sigilZ = CZ + 5;
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const r = Math.hypot(dx, dz);
      const isRing = r >= 3.1 && r <= 4.1;
      const isCross = (dx === 0 && Math.abs(dz) <= 2) || (dz === 0 && Math.abs(dx) <= 2);
      if (isRing || isCross) {
        const col = dx === 0 && dz === 0 ? PAL.lureAmber : isCross ? PAL.lureAqua : PAL.lureTealDeep;
        setMat(g, CX + dx, 8, sigilZ + dz, col, 'emissive_rune');
      }
    }
  }

  // Forged-bronze & wyrm-bone containment ring gripping the pedestal waist (y = 3..7)
  for (let y = 3; y <= 6; y++) {
    const rx = 14.8 - (y - 3) * 0.45;
    const rz = 15.6 - (y - 3) * 0.45;
    for (let a = 0; a < 76; a++) {
      const ang = (a / 76) * Math.PI * 2;
      const px = CX + Math.cos(ang) * rx;
      const pz = CZ + Math.sin(ang) * rz;
      const isClasp = a % 19 === 0 || a % 19 === 1;
      const isRim = y === 3 || y === 6;
      const col = isClasp
        ? PAL.bronzeGleam
        : isRim
          ? PAL.bronzeMid
          : PAL.bronzeDark;
      setMat(g, px, y, pz, col, 'metallic_forged');
    }
  }

  // Twin lateral fossil-bone & bronze shackle rings with hollowed apertures (g.clear())
  for (const side of [-1, 1]) {
    const rx = CX + side * 16;
    const ry = 5;
    const rz = CZ - 1;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d2 = dy * dy + dz * dz;
        if (d2 > 10.2) continue;
        if (d2 <= 3.0) {
          clearAt(g, rx, ry + dy, rz + dz);
          clearAt(g, rx + side, ry + dy, rz + dz);
        } else {
          const col = dy > 1 ? PAL.bronzeGleam : dy < -1 ? PAL.ironDeep : PAL.bronzeMid;
          setMat(g, rx, ry + dy, rz + dz, col, 'metallic_forged');
          setMat(g, rx - side, ry + dy, rz + dz, PAL.bronzeDark, 'metallic_forged');
        }
      }
    }
  }

  // Six curving fossilized wyrm rib prongs hugging the pedestal flanks (y = 4..13)
  const ribAngles = [-2.55, -2.0, -1.45, 1.45, 2.0, 2.55];
  for (const ang of ribAngles) {
    for (let s = 0; s <= 11; s++) {
      const t = s / 11;
      const rad = 14.5 - t * 3.8 + Math.sin(t * Math.PI) * 1.4;
      const y = 4 + t * 9.5;
      const px = CX + Math.cos(ang) * rad;
      const pz = CZ + Math.sin(ang) * rad;
      const r = t < 0.7 ? 1.1 : 0.6;
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx * dx + dz * dz > r * r + 0.1) continue;
          const col = t > 0.78 ? PAL.boneGleam : t > 0.35 ? PAL.boneIvory : PAL.boneTaupe;
          setMat(g, px + dx, y, pz + dz, col, 'bone_antler');
        }
      }
    }
  }
}

/**
 * Builds a faceted abyssal crystal shard prism along a tilted vector.
 */
function buildCrystalShard(g, origin, dir, len, baseR) {
  const d = normalize(dir);
  const ref = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const s1 = normalize(cross(d, ref));
  const s2 = normalize(cross(s1, d));
  const steps = Math.ceil(len * 2.2);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = t < 0.72 ? baseR * (1 - t * 0.25) : Math.max(0.45, baseR * 0.82 * (1 - (t - 0.72) / 0.28));
    const cx = origin[0] + d[0] * (t * len);
    const cy = origin[1] + d[1] * (t * len);
    const cz = origin[2] + d[2] * (t * len);
    const rb = Math.ceil(r);

    for (let a = -rb; a <= rb; a++) {
      for (let b = -rb; b <= rb; b++) {
        // Diamond/hexagonal prism cross-section
        if (Math.abs(a) + Math.abs(b) > r * 1.32) continue;
        const px = cx + s1[0] * a + s2[0] * b;
        const py = cy + s1[1] * a + s2[1] * b;
        const pz = cz + s1[2] * a + s2[2] * b;
        const isTip = t > 0.85;
        const col = isTip
          ? PAL.lureAqua
          : t > 0.6
            ? PAL.crystalGleam
            : (a + b) > 0
              ? PAL.crystalMint
              : t < 0.25
                ? PAL.crystalDeep
                : PAL.crystalTeal;
        const mat = isTip ? 'emissive_rune' : 'translucent_crystal';
        setMat(g, px, py, pz, col, mat);
      }
    }
  }
}

/**
 * Sweeps the arching segmented wyrm-bone angler stalk from the rear of the basalt pedestal
 * up and forward over the front center, banded with forged-bronze collars and a bioluminescent
 * underside nerve filament.
 */
function buildAnglerBoneStalk(g) {
  const p0 = [CX, 7, CZ - 9];
  const p1 = [CX, 28, CZ - 16];
  const p2 = [CX, 60, CZ - 4];
  const p3 = [CX, 49, CZ + 6];

  const steps = 96;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pos = evalCubic(p0, p1, p2, p3, t);
    const tang = evalCubicTangent(p0, p1, p2, p3, t);
    const side = normalize(cross(tang, [0, 1, 0]));
    const up = normalize(cross(side, tang));

    // Vertebral knuckle modulation along the stalk
    const knuckle = 0.35 * Math.pow(Math.abs(Math.sin(t * Math.PI * 10)), 2);
    const baseR = (3.4 * (1 - t * 0.56)) + knuckle;

    // Three forged-bronze containment collars along the arch
    const isCollar =
      (t >= 0.14 && t <= 0.2) ||
      (t >= 0.44 && t <= 0.5) ||
      (t >= 0.78 && t <= 0.84);

    const effR = isCollar ? baseR + 0.75 : baseR;
    const rb = Math.ceil(effR + 0.2);

    for (let a = -rb; a <= rb; a++) {
      for (let b = -rb; b <= rb; b++) {
        const dist = Math.hypot(a, b);
        if (dist > effR) continue;
        const px = pos[0] + side[0] * a + up[0] * b;
        const py = pos[1] + side[1] * a + up[1] * b;
        const pz = pos[2] + side[2] * a + up[2] * b;

        if (isCollar) {
          const isRuneStud = Math.abs(a) <= 0.6 && b > effR * 0.55;
          if (isRuneStud) {
            setMat(g, px, py, pz, PAL.lureAqua, 'emissive_rune');
          } else {
            const col = b > 0.4 ? PAL.bronzeGleam : b < -0.5 ? PAL.ironDeep : PAL.bronzeMid;
            setMat(g, px, py, pz, col, 'metallic_forged');
          }
        } else if (b < -effR * 0.45 && Math.abs(a) < 1.05 && t > 0.08 && t < 0.96) {
          // Glowing bioluminescent nerve filament running along the inner arch underside
          const col = i % 5 === 0 ? PAL.lureCoreWhite : PAL.lureAqua;
          setMat(g, px, py, pz, col, 'emissive_rune');
        } else {
          const col = b > effR * 0.45
            ? PAL.boneGleam
            : b > -0.3
              ? PAL.boneIvory
              : dist > effR * 0.75
                ? PAL.boneTaupe
                : PAL.boneShadow;
          setMat(g, px, py, pz, col, 'bone_antler');
        }
      }
    }

    // Small sculpted dorsal bone spurs along the upper arch crest
    if (i === 24 || i === 40 || i === 56 || i === 70) {
      for (let s = 1; s <= 5; s++) {
        const sx = pos[0] + up[0] * (baseR + s * 0.8) - tang[0] * (s * 0.55);
        const sy = pos[1] + up[1] * (baseR + s * 0.8) - tang[1] * (s * 0.55);
        const sz = pos[2] + up[2] * (baseR + s * 0.8) - tang[2] * (s * 0.55);
        const col = s >= 4 ? PAL.boneGleam : PAL.boneIvory;
        setMat(g, sx, sy, sz, col, 'bone_antler');
        if (s <= 2) {
          setMat(g, sx + 1, sy, sz, PAL.boneTaupe, 'bone_antler');
          setMat(g, sx - 1, sy, sz, PAL.boneTaupe, 'bone_antler');
        }
      }
    }
  }

  // Heavy forged-bronze root socket anchoring the stalk cleanly into the basalt rear
  for (let y = 5; y <= 11; y++) {
    const r = 5.4 - (y - 5) * 0.25;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r || d < r - 1.6) continue;
        const col = y >= 10 ? PAL.bronzeGleam : y <= 6 ? PAL.ironDeep : PAL.bronzeMid;
        setMat(g, CX + dx, y, CZ - 9 + dz, col, 'metallic_forged');
      }
    }
  }

  return p3;
}

/**
 * Builds the suspended open-work bone-and-bronze angler lantern cage directly below the stalk tip,
 * with hollowed cage windows (g.clear()), housing a multi-tiered phosphorescent angler core
 * (emissive_rune + translucent_crystal) and a downward faceted crystal finial.
 */
function buildSuspendedAnglerLanternCore(g, tipPos) {
  const lx = Math.round(tipPos[0]);
  const lz = Math.round(tipPos[2]);
  const topY = Math.round(tipPos[1]);
  const coreY = topY - 14; // Suspended around y = 35

  // Forged-bronze suspension stem & upper crown cap connecting tipPos down to lantern crown
  for (let y = topY - 4; y <= topY + 1; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        setMat(g, lx + dx, y, lz + dz, y === topY - 2 ? PAL.bronzeGleam : PAL.bronzeMid, 'metallic_forged');
      }
    }
  }
  // Upper crown collar ring (y = coreY + 9 .. coreY + 11)
  for (let y = coreY + 9; y <= coreY + 11; y++) {
    const r = y === coreY + 11 ? 3.2 : 4.8;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = y === coreY + 10 && d > r - 1.2 ? PAL.bronzeGleam : d > r - 1.4 ? PAL.bronzeMid : PAL.bronzeDark;
        setMat(g, lx + dx, y, lz + dz, col, 'metallic_forged');
      }
    }
  }

  // Lower lantern chalice ring (y = coreY - 10 .. coreY - 8)
  for (let y = coreY - 10; y <= coreY - 8; y++) {
    const r = y === coreY - 10 ? 3.2 : 4.6;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = y === coreY - 9 && d > r - 1.2 ? PAL.bronzeGleam : PAL.bronzeDark;
        setMat(g, lx + dx, y, lz + dz, col, 'metallic_forged');
      }
    }
  }

  // Hollow out the lantern interior air pocket cleanly with g.clear() before placing ribs & core
  for (let dy = -7; dy <= 8; dy++) {
    const t = dy / 8.5;
    const cavR = Math.max(2.0, 7.6 * Math.sqrt(Math.max(0, 1 - t * t * 0.72)));
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        if (Math.hypot(dx, dz) <= cavR) {
          clearAt(g, lx + dx, coreY + dy, lz + dz);
        }
      }
    }
  }

  // Six curving forged-bronze & wyrm-bone cage ribs arching around the open lantern chamber
  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let s = 0; s <= 32; s++) {
      const t = s / 32; // 0 = top cap, 1 = bottom chalice
      const y = (coreY + 10) - t * 19;
      const bulge = Math.sin(t * Math.PI);
      const rad = 3.8 + bulge * 5.2;
      const rx = lx + ca * rad;
      const rz = lz + sa * rad;

      const isBand = Math.abs(t - 0.5) < 0.06;
      const col = isBand
        ? PAL.bronzeGleam
        : k % 2 === 0
          ? (bulge > 0.7 ? PAL.boneGleam : PAL.boneIvory)
          : (bulge > 0.7 ? PAL.bronzeMid : PAL.bronzeDark);
      const mat = isBand || k % 2 === 1 ? 'metallic_forged' : 'bone_antler';

      setMat(g, rx, y, rz, col, mat);
      setMat(g, rx + ca * 0.8, y, rz + sa * 0.8, col, mat);
    }
  }

  // Equatorial bronze waist ring connecting all 6 ribs cleanly
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const rx = lx + Math.cos(ang) * 8.9;
    const rz = lz + Math.sin(ang) * 8.9;
    const isStud = a % 8 === 0;
    setMat(g, rx, coreY, rz, isStud ? PAL.lureAqua : PAL.bronzeMid, isStud ? 'emissive_rune' : 'metallic_forged');
  }

  // Multi-tiered phosphorescent angler lure core suspended inside the cage (connected to top & bottom caps)
  for (let dy = -8; dy <= 9; dy++) {
    const ny = dy / 8.5;
    const rShell = Math.max(0.8, 5.2 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)));
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        // Faceted octahedron/teardrop crystal core
        const dOct = Math.hypot(dx, dz) * 0.85 + Math.max(Math.abs(dx), Math.abs(dz)) * 0.25;
        if (dOct > rShell) continue;

        const rNorm = dOct / Math.max(0.1, rShell);
        const absY = Math.abs(ny);

        if (rNorm < 0.48 && absY < 0.65) {
          // Incandescent golden-white angler heart
          const col = rNorm < 0.26 ? PAL.lureCoreWhite : PAL.lureAmber;
          setMat(g, lx + dx, coreY + dy, lz + dz, col, 'emissive_rune');
        } else if (rNorm < 0.78) {
          // Middle bioluminescent aqua-teal mantle
          const col = (dx + dy + dz) % 2 === 0 ? PAL.lureAqua : PAL.lureTealDeep;
          setMat(g, lx + dx, coreY + dy, lz + dz, col, 'emissive_rune');
        } else {
          // Faceted translucent abyssal crystal outer shell
          const col = dy > 2 ? PAL.crystalGleam : dy < -2 ? PAL.crystalDeep : PAL.crystalMint;
          setMat(g, lx + dx, coreY + dy, lz + dz, col, 'translucent_crystal');
        }
      }
    }
  }

  // Six outward-jutting mini crystal fins radiating from the lantern core between the ribs
  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * Math.PI * 2;
    buildCrystalShard(
      g,
      [lx + Math.cos(ang) * 3.5, coreY + (k % 2 === 0 ? 1 : -1), lz + Math.sin(ang) * 3.5],
      [Math.cos(ang), k % 2 === 0 ? 0.35 : -0.25, Math.sin(ang)],
      4.5,
      1.35
    );
  }

  // Downward faceted crystal stalactite finial hanging below the lower chalice ring
  buildCrystalShard(
    g,
    [lx, coreY - 10, lz],
    [0, -1, 0],
    8.5,
    2.2
  );
}

/**
 * Basal abyssal crystal prism clusters erupting from the basalt pedestal fissures.
 */
function buildBasalCrystalClusters(g) {
  const clusters = [
    // Left flank cluster
    { o: [CX - 10, 6, CZ + 2], d: [-0.45, 1.0, 0.25], len: 11.5, r: 2.1 },
    { o: [CX - 12, 5, CZ + 5], d: [-0.65, 0.85, 0.4], len: 8.0, r: 1.5 },
    { o: [CX - 8, 7, CZ - 2], d: [-0.3, 1.0, -0.2], len: 9.0, r: 1.6 },
    // Right flank cluster
    { o: [CX + 10, 6, CZ + 3], d: [0.48, 1.0, 0.22], len: 10.5, r: 2.0 },
    { o: [CX + 12, 5, CZ - 1], d: [0.62, 0.85, -0.25], len: 8.5, r: 1.5 },
    // Front low crystal spurs framing the rune sigil
    { o: [CX - 6, 6, CZ + 11], d: [-0.35, 0.9, 0.55], len: 6.5, r: 1.4 },
    { o: [CX + 6, 6, CZ + 11], d: [0.35, 0.9, 0.55], len: 6.5, r: 1.4 },
  ];
  for (const c of clusters) {
    buildCrystalShard(g, c.o, c.d, c.len, c.r);
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildReefBasaltPedestal(g);
  const tipPos = buildAnglerBoneStalk(g);
  buildSuspendedAnglerLanternCore(g, tipPos);
  buildBasalCrystalClusters(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '诱光蠕虫灯笼核',
  nameEn: 'Lure Wyrm Angler Core',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
