/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_impact_shatter_cone_outcrop.js
 * Wave BLD-LANDFORM-DETAIL-42 | Slice L02 | Impact Geology Local Detail 1/5
 * `lf_det_impact_shatter_cone_outcrop` (星陨震裂锥岩层露头 / Shatter Cone Outcrop)
 *
 * True-scale local impact-geology outcrop (4.50m x 3.25m x 3.625m at 0.0625m/voxel):
 * - Grounded stratified bedrock plinth and compacted scree apron at y = 0.
 * - Steep fractured carbonate-and-slate outcrop face sculpted with three nested
 *   conical shatter cones whose apices point toward the shockwave origin.
 * - Crisp radiating horsetail striations (alternating raised ribs and dark grooves)
 *   fanning downward across each cone flank, accented with iron-oxide shock veins
 *   and pale calcite dust in recessed joints.
 * - Strictly dry-shell, zero water, zero emissive flames/smoke, 100% connected solid.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'lf_det_impact_shatter_cone_outcrop';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625;
const DIM_X = 72; // 4.50m
const DIM_Y = 52; // 3.25m
const DIM_Z = 58; // 3.625m

const MATERIAL_KEYS = ['stone', 'slate', 'sandstone', 'ash', 'soil'];

function hash2(x, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 211) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return ((Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k));
}

function shade(hex, f) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function createCanonicalGrid(w, h, d) {
  const g = grid(w, h, d, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function setCell(g, x, y, z, color, matKey = 'stone') {
  const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, matKey);
}

// Stratified shocked carbonate and dark slate bedrock coloring
function strataColor(x, y, z) {
  const dip = y + x * 0.08 - z * 0.06 + Math.sin(x * 0.14) * 1.1;
  const band = Math.floor(dip / 4.2);
  const fine = Math.sin(dip * 1.35);
  const palette = [
    0x8e8068,
    0xa6977e,
    0x766c5c,
    0xb5a68c,
    0x65615c,
    0x9b8c74,
    0x565556,
  ];
  let col = palette[((band % palette.length) + palette.length) % palette.length];
  if (fine > 0.72) col = mixHex(col, 0xc9bca4, 0.25);
  else if (fine < -0.78) col = mixHex(col, 0x3f3c38, 0.30);
  // Subtle blocky fracture tone shift
  const blk = hash3(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), 307);
  col = shade(col, 0.90 + blk * 0.20);
  // Base dust darkening near y = 0..4
  if (y < 5) {
    col = mixHex(col, 0x5c5347, (5 - y) * 0.10);
  }
  return col;
}

export function build(opts = {}) {
  const g = createCanonicalGrid(DIM_X, DIM_Y, DIM_Z);
  const cx = 36;
  const cz = 31;

  // 1. Grounded stratified bedrock plinth & compacted scree apron (y = 0..7)
  for (let x = 2; x < DIM_X - 2; x++) {
    for (let z = 2; z < DIM_Z - 2; z++) {
      const dx = (x - cx) / 31;
      const dz = (z - cz) / 24;
      const angle = Math.atan2(dz, dx);
      const lobing = 0.08 * Math.sin(angle * 3 + 0.6) + 0.06 * Math.cos(angle * 5 - 0.9);
      const dist = Math.hypot(dx, dz) + lobing;
      if (dist > 1.02) continue;

      const edgeT = Math.max(0, Math.min(1, 1 - dist / 1.02));
      const plinthH = Math.max(1, Math.round(2 + edgeT * 5.2 + (hash2(x, z, 41) - 0.5) * 1.4));
      for (let y = 0; y <= plinthH; y++) {
        let col = strataColor(x, y, z);
        let mat = 'stone';
        if (y === plinthH && dist > 0.72) {
          col = mixHex(0x887964, 0xa89b84, hash2(Math.floor(x / 2), Math.floor(z / 2), 89));
          mat = dist > 0.86 ? 'ash' : 'soil';
        } else if (y === 0) {
          col = mixHex(col, 0x45413b, 0.35);
          mat = 'slate';
        }
        setCell(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Main stepped outcrop backing ridge (asymmetric cliff mass behind shatter cones)
  for (let x = 8; x < DIM_X - 8; x++) {
    for (let z = 8; z < 44; z++) {
      const nx = (x - 35) / 25;
      const nz = (z - 22) / 17;
      const ridgeSkew = nx * 0.24;
      const ell = nx * nx + nz * nz;
      if (ell > 1.15) continue;

      const shoulder = Math.exp(-Math.pow(nx + 0.32, 2) * 3.0) * 12;
      const peak = Math.exp(-Math.pow(nx - 0.14, 2) * 3.5) * 20;
      const stepNoise = Math.floor((Math.sin(x * 0.28 + z * 0.16) + 1) * 1.5);
      // Steep front fracture face sloping slightly back toward z=12..24
      const frontClip = 26 + 4.5 * Math.cos(nx * 1.8) + stepNoise * 0.5;
      if (z > frontClip + 9) continue;

      const profileZ = Math.max(0, Math.min(1, 1 - Math.abs(z - 20) / 16));
      let h = Math.round((16 + peak + shoulder) * Math.pow(profileZ, 0.52) - ridgeSkew * 4 + stepNoise * 1.4);
      // Carve sharp geological terraces on the back side
      if (z < 20) {
        h = Math.min(h, Math.round(h / 4) * 4 + 2);
      }
      if (h > DIM_Y - 5) h = DIM_Y - 5;
      if (h < 5) continue;

      for (let y = 1; y <= h; y++) {
        // Slight overhang/step modulation on front face
        const overhang = (z > 28 && y > 16 && (y % 9 < 3)) ? 1 : 0;
        if (overhang && z > frontClip + 4) continue;
        let col = strataColor(x, y, z);
        let mat = (y % 9 >= 6) ? 'sandstone' : 'stone';
        if (y === h) {
          col = mixHex(col, 0xb8aa92, 0.28);
          mat = 'sandstone';
        }
        // Subtle oxidized joint vein running diagonally across the mass
        const veinDist = Math.abs((y - 20) - (x - 36) * 0.45 + Math.sin(z * 0.25) * 1.2);
        if (veinDist < 1.15 && hash3(x, y, z, 511) > 0.25) {
          col = mixHex(col, 0x8b5638, 0.55);
          mat = 'sandstone';
        }
        setCell(g, x, y, z, col, mat);
      }
    }
  }

  // 3. Sculpt three nested shatter cones with crisp radiating horsetail striations
  const cones = [
    // Hero central shatter cone (apex high, fanning wide toward the front base)
    { ax: 36, ay: 45, az: 26, h: 38, rBase: 17.5, tiltZ: 0.44, tiltX: -0.05, ribs: 20, phase: 0.2 },
    // Secondary left shatter cone (nested slightly forward-left)
    { ax: 21, ay: 32, az: 31, h: 26, rBase: 12.0, tiltZ: 0.48, tiltX: -0.18, ribs: 15, phase: 1.1 },
    // Secondary right shatter cone (nested slightly forward-right)
    { ax: 50, ay: 34, az: 29, h: 28, rBase: 12.8, tiltZ: 0.42, tiltX: 0.16, ribs: 16, phase: 2.3 },
    // Small front basal cone wedged at the hero cone's toe
    { ax: 33, ay: 22, az: 39, h: 17, rBase: 8.6, tiltZ: 0.52, tiltX: 0.04, ribs: 13, phase: 0.8 },
  ];

  for (const c of cones) {
    const steps = c.h * 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps; // 0 = apex, 1 = base
      const yCenter = c.ay - t * c.h;
      const zCenter = c.az + t * c.h * c.tiltZ;
      const xCenter = c.ax + t * c.h * c.tiltX;
      const baseR = 1.4 + Math.pow(t, 0.92) * c.rBase;

      const minX = Math.max(2, Math.floor(xCenter - baseR - 2));
      const maxX = Math.min(DIM_X - 3, Math.ceil(xCenter + baseR + 2));
      const minZ = Math.max(2, Math.floor(zCenter - baseR - 2));
      const maxZ = Math.min(DIM_Z - 3, Math.ceil(zCenter + baseR + 2));
      const iy = Math.round(yCenter);
      if (iy < 1 || iy >= DIM_Y - 1) continue;

      for (let x = minX; x <= maxX; x++) {
        for (let z = minZ; z <= maxZ; z++) {
          const dx = x - xCenter;
          const dz = z - zCenter;
          const r = Math.hypot(dx, dz);
          const theta = Math.atan2(dz, dx);

          // Horsetail striation: secondary sub-ribs split outward as t increases
          const primary = Math.cos(theta * c.ribs + c.phase);
          const secondary = Math.cos(theta * c.ribs * 2 + c.phase * 1.7 + t * 2.2) * (0.25 + 0.55 * t);
          const horsetail = primary * 0.65 + secondary * 0.35;
          const ribAmp = (0.35 + 1.05 * t);
          const targetR = baseR + horsetail * ribAmp;

          // Solid inner cone + sculpted front striated shell
          if (r <= targetR) {
            const isFrontShell = r >= targetR - 2.3 && dz >= -baseR * 0.4;
            let col;
            let mat = 'slate';

            if (isFrontShell) {
              if (horsetail > 0.32) {
                // Raised rib crest catches light (cool slate-silver with warm apex tint)
                col = mixHex(0x6e737a, 0xa89d86, 0.28 + (1 - t) * 0.26);
                mat = 'stone';
              } else if (horsetail < -0.25) {
                // Deep dark shatter-cone groove
                col = mixHex(0x373a40, 0x48443f, t * 0.35);
                mat = 'slate';
              } else {
                // Mid flank slope
                col = mixHex(0x52565c, 0x6f685c, 0.25 + Math.sin(yCenter * 0.4) * 0.15);
                mat = 'slate';
              }
              // Rusty shock-plane oxidation near apex and lower mid-band
              if (t < 0.18 || (t > 0.58 && t < 0.68 && horsetail < 0)) {
                col = mixHex(col, 0x8b5638, 0.35);
              }
              // Pale calcite dust tucked into deep grooves near base
              if (t > 0.72 && horsetail < -0.45) {
                col = mixHex(col, 0xd0c6b2, 0.40);
                mat = 'ash';
              }
            } else {
              col = strataColor(x, iy, z);
              mat = 'stone';
            }
            setCell(g, x, iy, z, col, mat);
          }
        }
      }
    }
  }

  // 4. Stepped angular fracture ledges wedged into the plinth apron (100% grounded)
  const ledges = [
    { x: 16, y: 6, z: 42, rx: 7, ry: 4.5, rz: 5.5, col: 0x7b7162, mat: 'stone' },
    { x: 54, y: 5, z: 41, rx: 6.5, ry: 4.0, rz: 5.0, col: 0x625f5c, mat: 'slate' },
    { x: 42, y: 4, z: 47, rx: 5.5, ry: 3.2, rz: 4.2, col: 0x94866e, mat: 'sandstone' },
    { x: 25, y: 4, z: 47, rx: 4.8, ry: 2.8, rz: 3.8, col: 0x5c5c60, mat: 'slate' },
  ];
  for (const l of ledges) {
    for (let x = Math.floor(l.x - l.rx); x <= Math.ceil(l.x + l.rx); x++) {
      for (let z = Math.floor(l.z - l.rz); z <= Math.ceil(l.z + l.rz); z++) {
        for (let y = 0; y <= Math.ceil(l.y + l.ry); y++) {
          const d = Math.hypot((x - l.x) / l.rx, (y - l.y * 0.65) / l.ry, (z - l.z) / l.rz);
          const angular = d + 0.14 * Math.sin(x * 0.8 + y * 0.6 - z * 0.7);
          if (angular <= 1.0) {
            let col = shade(l.col, 0.88 + hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 607) * 0.22);
            if (y === Math.ceil(l.y + l.ry * 0.35)) col = mixHex(col, 0xc9bca4, 0.20);
            setCell(g, x, y, z, col, l.mat);
          }
        }
      }
    }
  }

  return finish(ITEM_ID, g, opts, {
    category: 'biome_wonder',
    subGroup: 'impact',
    landformFamily: 'impact',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Impact Shatter Cone Outcrop',
  nameZh: '星陨震裂锥岩层露头',
  category: 'biome_wonder',
  subGroup: 'impact',
  landformFamily: 'impact',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
  buildVisual: build,
});

export default entry;
