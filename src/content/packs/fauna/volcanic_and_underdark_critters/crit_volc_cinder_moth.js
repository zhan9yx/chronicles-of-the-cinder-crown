/**
 * @file src/content/packs/fauna/volcanic_and_underdark_critters/crit_volc_cinder_moth.js
 * Volcanic ambient critter: Cinder Moth (`crit_volc_cinder_moth`).
 * Biome target: `cinder_charred_thicket`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Obsidian-velvet thorax & segmented abdomen (`fur`), perched on 6 slender grounded tarsi.
 * - Head with warm amber compound eyes (`eye_cornea`) and feathery plumed antennae (`fur`).
 * - Broad charred-charcoal forewings & scalloped hindwings (`silk`) with glowing ember-orange
 *   eyespots (`emissive_rune`) and ash-cream margin crescents.
 * - Strict 6-bone rig (`root`, `thorax`, `abdomen`, `head`, `wing_l`, `wing_r`), 8 drawCalls (<= 12),
 *   zero `matte_voxel` vertices, 2-vox grounded feet so LOD1 preserves minY === 0.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_volc_cinder_moth';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_volcanic_and_underdark_critters';
export const BIOME_ID = 'cinder_charred_thicket';
export const VOXEL_SIZE = 0.005;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'special',
  'attack',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  velvetDeep: 0x16141a,
  velvetMid: 0x221d26,
  velvetSoft: 0x312a34,
  collarDark: 0x4b3f3f,
  collarAsh: 0x6f5f5a,
  collarTip: 0x98847c,
  abdomenBand: 0x6b3a26,
  abdomenStripe: 0x8f4e2a,
  legCharcoal: 0x262024,
  legFoot: 0x463a39,
  wingRoot: 0x151218,
  wingDark: 0x1f1b22,
  wingMid: 0x2e2730,
  wingDust: 0x453840,
  wingVein: 0x110e13,
  wingBorder: 0x5c463d,
  wingAshCrescent: 0xbda292,
  emberCrimson: 0xa62a12,
  emberOrange: 0xe65817,
  emberAmber: 0xff9a24,
  emberCore: 0xffe26a,
  antennaShaft: 0x241d22,
  antennaBarb: 0x735042,
  antennaTip: 0xb07c62,
  eyePupil: 0x161012,
  eyeIris: 0xe08620,
  eyeRim: 0xb85814,
  eyeGlint: 0xfff0ba,
});

const SHADE_FUR_DARK = paint('fur', PAL.velvetMid, { variance: 0.08 });
const SHADE_COLLAR = paint('fur', PAL.collarAsh, { variance: 0.08 });
const SHADE_WING_MEMBRANE = paint('silk', PAL.wingMid, { variance: 0.07 });

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeSemanticPart(kernel, defaultMat) {
  kernel.bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const anchor = pivot.map((v, i) => v - lo[i]);
    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const point = (x, y, z, color, mat = defaultMat) => {
        if (color == null) return;
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= g.dimX || iy >= g.dimY || iz >= g.dimZ) return;
        const c = typeof color === 'function' ? color(Math.round(x), Math.round(y), Math.round(z)) : color;
        if (c == null) return;
        g.set(ix, iy, iz, c, mat);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = defaultMat) => {
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
              const nx = (x - cx) / Math.max(0.5, rx);
              const ny = (y - cy) / Math.max(0.5, ry);
              const nz = (z - cz) / Math.max(0.5, rz);
              const d2 = nx * nx + ny * ny + nz * nz;
              if (d2 > 1.0) continue;
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz, d2) : shadeFn;
              if (col != null) point(x, y, z, col, mat);
            }
          }
        }
      };
      const rod = (nodes, shadeFn, mat = defaultMat) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
          const steps = Math.max(4, Math.ceil(dist * 2.4));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            if (r <= 0.65) {
              const col = typeof shadeFn === 'function' ? shadeFn(Math.round(px), Math.round(py), Math.round(pz), t) : shadeFn;
              point(px, py, pz, col, mat);
            } else {
              const ir = Math.ceil(r);
              for (let dz = -ir; dz <= ir; dz++) {
                for (let dy = -ir; dy <= ir; dy++) {
                  for (let dx = -ir; dx <= ir; dx++) {
                    if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
                      const wx = Math.round(px + dx);
                      const wy = Math.round(py + dy);
                      const wz = Math.round(pz + dz);
                      const col = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                      point(wx, wy, wz, col, mat);
                    }
                  }
                }
              }
            }
          }
        }
      };
      drawFn({ point, ellipsoid, rod, grid: g });
    });
  };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.78,
  nightGlow: 0.45,
  moodTint: 'ember_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.02, 0.045, 0.045]), max: Object.freeze([-0.01, 0.065, 0.06]) }),
    center: Object.freeze([-0.015, 0.055, 0.0525]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Compound',
    irisHex: '#e08620',
    eyelidHex: '#221d26',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.01, 0.045, 0.045]), max: Object.freeze([0.02, 0.065, 0.06]) }),
    center: Object.freeze([0.015, 0.055, 0.0525]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Compound',
    irisHex: '#e08620',
    eyelidHex: '#221d26',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'arachnid_insect',
  archetype: 'avian_winged',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'cinder_moth',
  speciesClade: 'arachnid_insect',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#16141a', eyelidHex: '#221d26' },
    mouth: { bone: 'head', lipHex: '#312a34', backingHex: '#16141a' },
    overlays: { eyeGlow01: 0.45, eyeGlowHex: '#ff9a24' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.2,
  breathHz: 0.9,
  breath: 0.02,
  sway: 0.03,
  tailLag: 0.35,
  crestLag: 0.25,
  wingBind: 'spread',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildWing(side, point) {
  const s = side === 'l' ? -1 : 1;
  // Forewing: arched broad volcanic moth wing (ax = 2..32, z = -4..16)
  for (let ax = 2; ax <= 32; ax++) {
    const u = (ax - 2) / 30;
    const zLead = 6.2 + Math.sin(u * Math.PI * 0.56) * 9.6 - Math.pow(Math.max(0, u - 0.72), 2) * 28.0;
    const scallop = Math.sin(u * 26.0) * 0.85 * Math.pow(u, 0.6);
    const zTrail = -3.8 - Math.sin(u * Math.PI * 0.78) * 1.4 + u * 2.2 + scallop;
    const spanLift = Math.sin(u * Math.PI * 0.62) * 4.4;

    for (let z = Math.ceil(zTrail); z <= Math.floor(zLead); z++) {
      const chordSpan = Math.max(1, zLead - zTrail);
      const v = (z - zTrail) / chordSpan;
      const camber = Math.sin(v * Math.PI) * (1.2 - 0.7 * u);
      const y = Math.round(11.6 + spanLift + camber);
      const x = s * ax;

      // Glowing ember-orange eyespot on outer-mid forewing + softly rounded apical ember fleck
      const eyeDist = Math.hypot((ax - 20.0) * 0.92, (z - 5.2) * 1.0);
      const secDist = Math.hypot((ax - 26.6) * 1.05, (z - 8.4) * 1.05);
      const isBorder = z <= zTrail + 1.4 || z >= zLead - 1.3 || ax >= 30;
      const angle = Math.atan2(z - 2.0, Math.max(1, ax - 2));
      const isVein = Math.abs(Math.sin(angle * 7.8)) < 0.085 && ax > 4 && ax < 29;

      if (eyeDist < 3.6) {
        let col = PAL.emberCrimson;
        if (eyeDist < 1.15) col = PAL.emberCore;
        else if (eyeDist < 2.15) col = PAL.emberAmber;
        else if (eyeDist < 2.95) col = PAL.emberOrange;
        point(x, y, z, col, 'emissive_rune');
        if (ax <= 24) point(x, y - 1, z, col, 'emissive_rune');
        continue;
      }
      if (secDist < 2.15) {
        const col = secDist < 0.95 ? PAL.emberAmber : secDist < 1.55 ? PAL.emberOrange : PAL.emberCrimson;
        point(x, y, z, col, 'emissive_rune');
        continue;
      }

      let col;
      const thick = ax <= 7 || z >= zLead - 1.2;
      if (eyeDist < 4.9 || secDist < 2.9) {
        col = PAL.wingVein;
      } else if (isBorder) {
        const dotWave = (ax + Math.round(z)) % 4 === 0;
        col = ax >= 18 && z <= zTrail + 2.2 && dotWave ? PAL.wingAshCrescent : PAL.wingBorder;
      } else if (isVein) {
        col = PAL.wingVein;
      } else if (ax <= 7) {
        col = hash3(x, y, z) > 0.45 ? PAL.wingRoot : PAL.velvetSoft;
      } else {
        col = hash3(x, y, z) > 0.62 ? PAL.wingDust : SHADE_WING_MEMBRANE(x, y, z);
      }
      point(x, y, z, col, 'silk');
      if (thick) point(x, y - 1, z, PAL.wingRoot, 'silk');
    }
  }

  // Scalloped hindwing: layered 1 voxel below forewing trailing edge with gentle swallow lobe
  for (let ax = 2; ax <= 24; ax++) {
    const u = (ax - 2) / 22;
    const zLead = 1.5 - u * 1.4;
    const lobe = Math.sin(u * Math.PI) * 14.5;
    const tailExt = Math.exp(-Math.pow((u - 0.56) * 4.5, 2)) * 4.6;
    const scallop = Math.sin(u * 21.0) * 1.05 * Math.sin(u * Math.PI);
    const zTrail = -3.8 - lobe - tailExt + scallop;
    const spanLift = Math.sin(u * Math.PI * 0.65) * 2.2;

    for (let z = Math.ceil(zTrail); z <= Math.floor(zLead); z++) {
      const y = Math.round(10.0 + spanLift);
      const x = s * ax;

      // Glowing ember-orange hindwing eyespot
      const hindEye = Math.hypot((ax - 13.0) * 0.95, (z + 10.5) * 0.95);
      const edgeEmber = u > 0.2 && u < 0.85 && z <= zTrail + 1.8 && Math.abs(Math.sin(u * 19.0)) > 0.72;
      if (hindEye < 3.4) {
        let col = PAL.emberCrimson;
        if (hindEye < 1.1) col = PAL.emberCore;
        else if (hindEye < 2.0) col = PAL.emberAmber;
        else if (hindEye < 2.8) col = PAL.emberOrange;
        point(x, y, z, col, 'emissive_rune');
        continue;
      }
      if (edgeEmber) {
        point(x, y, z, PAL.emberOrange, 'emissive_rune');
        continue;
      }

      const angle = Math.atan2(z + 3, Math.max(1, ax - 1));
      const isVein = Math.abs(Math.sin(angle * 6.5)) < 0.09 && ax > 3 && ax < 22;
      let col;
      if (hindEye < 4.5) col = PAL.wingVein;
      else if (z <= zTrail + 1.4 || ax >= 22) col = hash3(x, y, z) > 0.66 ? PAL.wingAshCrescent : PAL.wingBorder;
      else if (isVein) col = PAL.wingVein;
      else if (ax < 7) col = PAL.wingRoot;
      else col = hash3(x, y, z) > 0.58 ? PAL.wingDark : PAL.wingMid;
      point(x, y, z, col, 'silk');
      if (ax <= 5) point(x, y + 1, z, PAL.wingRoot, 'silk');
    }
  }
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'fur');

  // 1. THORAX (obsidian-velvet arched fuzzy body + ash-russet ruff + 6 perched grounded tarsi)
  part('thorax', 'root', [0, 10, 0], [-11, 0, -9], [11, 18, 9], ({ point, ellipsoid, rod }) => {
    ellipsoid(0, 10.6, 0.5, 5.4, 4.9, 6.6, (x, y, z, nx, ny) => {
      const n = hash3(x + 3, y + 7, z + 11);
      if (z >= 4 && ny > -0.15) {
        return n > 0.58 ? PAL.collarTip : n > 0.25 ? SHADE_COLLAR(x, y, z) : PAL.collarDark;
      }
      if (ny > 0.52 && Math.abs(nx) < 0.35 && n > 0.55) return PAL.velvetSoft;
      if (ny < -0.55) return PAL.velvetDeep;
      return SHADE_FUR_DARK(x, y, z);
    }, 'fur');

    // Dorsal velvet shoulder tegulae tucking over wing roots
    for (const s of [-1, 1]) {
      ellipsoid(s * 4.2, 12.2, 1.5, 2.0, 2.2, 3.8, (x, y, z) => (
        z >= 3 ? PAL.collarAsh : PAL.velvetSoft
      ), 'fur');
    }

    // Six slender perched legs descending from thorax strictly to y = 0..1 (LOD1-safe connected tarsi)
    const legSpecs = [
      [5.5, 4.5, 8.2, 6.8],
      [2.0, 0.5, 9.6, 1.2],
      [-2.5, -4.5, 8.8, -5.8],
    ];
    for (const s of [-1, 1]) {
      for (const [zBase, zMid, xFoot, zFoot] of legSpecs) {
        rod([
          [s * 3.6, 7.6, zBase, 1.22],
          [s * 6.4, 4.8, zMid, 1.06],
          [s * xFoot, 1.2, zFoot, 0.95],
        ], (x, y) => (y <= 2 ? PAL.legFoot : PAL.legCharcoal), 'fur');
        // 2-voxel thick grounded tarsal pad at y = 0..1 so LOD1 keeps minY === 0.0000
        const fx = Math.round(s * xFoot);
        const fz = Math.round(zFoot);
        point(fx, 0, fz, PAL.legFoot, 'fur');
        point(fx, 1, fz, PAL.legFoot, 'fur');
        point(fx + s, 0, fz, PAL.legCharcoal, 'fur');
        point(fx + s, 1, fz, PAL.legCharcoal, 'fur');
        point(fx, 0, fz + (zFoot >= 0 ? 1 : -1), PAL.legFoot, 'fur');
      }
    }
  });

  // 2. ABDOMEN (segmented charcoal-velvet moth tail with ember-copper rings & forked tail tuft)
  part('abdomen', 'thorax', [0, 9, -5], [-6, 3, -24], [6, 15, -2], ({ point, ellipsoid }) => {
    for (let z = -22; z <= -3; z++) {
      const t = (z + 22) / 19;
      const rx = 1.2 + Math.sin(t * Math.PI * 0.88) * 3.4;
      const ry = 1.1 + Math.sin(t * Math.PI * 0.88) * 3.0;
      const cy = 8.4 + t * 1.6;
      const isRing = z <= -6 && z >= -19 && Math.abs(z) % 3 === 0;
      ellipsoid(0, cy, z, rx, ry, 0.85, (x, y, zz, _nx, ny) => {
        if (isRing && ny > -0.3) return hash3(x, y, zz) > 0.45 ? PAL.abdomenStripe : PAL.abdomenBand;
        if (ny < -0.5) return PAL.velvetDeep;
        return SHADE_FUR_DARK(x, y, zz);
      }, 'fur');
    }
    // Fluffy ember-tipped caudal anal tuft
    for (const s of [-1, 1]) {
      point(s, 8, -22, PAL.abdomenBand, 'fur');
      point(s * 2, 8, -23, PAL.collarAsh, 'fur');
      point(s, 9, -22, PAL.collarTip, 'fur');
    }
    point(0, 8, -23, PAL.velvetSoft, 'fur');
  });

  // 3. HEAD (obsidian velvet head, inset amber compound eyes, feathery plumed antennae, curled proboscis)
  part('head', 'thorax', [0, 11, 7], [-11, 6, 4], [11, 22, 22], ({ point, ellipsoid, rod }) => {
    ellipsoid(0, 11.4, 9.4, 3.9, 3.3, 3.6, (x, y, z, _nx, ny) => {
      if (z >= 10 && ny > 0.42) return PAL.collarTip;
      return SHADE_FUR_DARK(x, y, z);
    }, 'fur');

    // Compact tucked curled proboscis beneath the snout
    rod([
      [0, 9.2, 12.2, 0.7],
      [0, 7.6, 13.0, 0.6],
      [0, 7.4, 11.6, 0.5],
    ], PAL.antennaShaft, 'fur');

    // Inset rounded dark-amber compound eyes framed cleanly by obsidian velvet brow/cheek
    for (const s of [-1, 1]) {
      // Velvet brow ridge wrapping top edge of eye
      point(s * 3, 13, 10, PAL.velvetDeep, 'fur');
      point(s * 3, 13, 11, PAL.velvetSoft, 'fur');
      point(s * 3, 10, 9, PAL.velvetDeep, 'fur');
      for (let y = 10; y <= 12; y++) {
        for (let z = 10; z <= 12; z++) {
          const isGlint = y === 12 && z === 12;
          const isPupil = y === 11 && z === 11;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : y === 10 ? PAL.eyeRim : PAL.eyeIris;
          point(s * 3, y, z, col, 'eye_cornea');
          if ((y === 11 || y === 12) && (z === 10 || z === 11)) {
            point(s * 4, y, z, y === 12 && z === 11 ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeRim, 'eye_cornea');
          }
        }
      }

      // Signature feathery plumed pectinate antennae curving forward, outward & upward
      const rachis = [
        [s * 1.6, 13.6, 10.6, 0.65],
        [s * 3.8, 15.8, 13.4, 0.6],
        [s * 6.4, 17.6, 16.4, 0.55],
        [s * 8.6, 19.2, 19.2, 0.5],
      ];
      rod(rachis, PAL.antennaShaft, 'fur');

      // Alternating arched plume barbs (rami) flanking each antenna shaft
      for (let i = 1; i <= 6; i++) {
        const t = i / 7;
        const bx = s * (1.8 + t * 6.6);
        const by = 13.8 + t * 5.2;
        const bz = 10.8 + t * 8.2;
        const len = Math.max(1.2, 2.8 - Math.abs(t - 0.52) * 3.0);
        // Outer barb
        point(bx + s * len, by + 0.4, bz - 0.2, PAL.antennaTip, 'fur');
        point(bx + s * (len * 0.55), by + 0.2, bz, PAL.antennaBarb, 'fur');
        // Inner upward barb
        point(bx - s * (len * 0.45), by + 1.0, bz + 0.3, PAL.antennaTip, 'fur');
        point(bx - s * 0.2, by + 0.5, bz + 0.1, PAL.antennaBarb, 'fur');
      }
    }
  });

  // 4. WING_L (charred charcoal forewing + scalloped hindwing + glowing ember-orange eyespots)
  part('wing_l', 'thorax', [-3, 12, 2], [-34, 6, -24], [-1, 18, 17], ({ point }) => {
    buildWing('l', point);
  });

  // 5. WING_R (mirror right wing)
  part('wing_r', 'thorax', [3, 12, 2], [1, 6, -24], [34, 18, 17], ({ point }) => {
    buildWing('r', point);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isFly = act === 'fly' || act === 'fly_flap' || act === 'special' || act === 'run';
    const isGlide = act === 'fly_glide';
    const flapFreq = isFly ? 14.0 : isGlide ? 1.8 : 2.1;
    const flapAmp = isFly ? 0.68 : isGlide ? 0.14 : 0.18;
    const wingL = handle.joints.wing_l;
    const wingR = handle.joints.wing_r;
    if (act === 'preen') {
      const groom = Math.sin(t * 3.1);
      if (wingL) wingL.rotation.z = -0.58 - 0.14 * groom;
      if (wingR) wingR.rotation.z = 0.20 + 0.06 * Math.sin(t * 2.1);
    } else {
      if (wingL) wingL.rotation.z = -0.10 - flapAmp * Math.sin(t * flapFreq);
      if (wingR) wingR.rotation.z = 0.10 + flapAmp * Math.sin(t * flapFreq);
    }
    const thorax = handle.joints.thorax;
    if (thorax && isFly) {
      thorax.position.y = thorax.pivotLocal.y + 0.018 + 0.014 * Math.sin(t * flapFreq - 0.5);
    }
    const abdomen = handle.joints.abdomen;
    if (abdomen) abdomen.rotation.x = 0.06 * Math.sin(t * (isFly ? flapFreq * 0.5 : 1.8) - 0.7);
    const head = handle.joints.head;
    if (head) {
      if (act === 'preen') {
        head.rotation.y = -0.46 + 0.10 * Math.sin(t * 3.1);
        head.rotation.x = 0.34 + 0.12 * Math.sin(t * 7.2);
      } else {
        head.rotation.x = 0.04 * Math.sin(t * 2.4);
      }
    }
    return res;
  };
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  const handle = buildVisual(ctx);
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId: ASSET_ID,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.165, y: 0.0, z: -0.115 }),
  max: Object.freeze({ x: 0.165, y: 0.11, z: 0.105 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '灰烬夜蛾',
    nameEn: 'Cinder Moth',
    lore: '栖息于焦木灰林的绒黑夜蛾，炭色翅膜间点缀炽橙眼斑，羽状触须灵敏捕捉余烬热流。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'volcanic', 'moth', 'cinder_charred_thicket', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.22,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'arboreal_avian',
    dietType: 'herbivore',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.volc_udk.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.volc_udk.fauna.${ASSET_ID}.lore`,
  name: '灰烬夜蛾',
  nameEn: 'Cinder Moth',
  lore: '栖息于焦木灰林的绒黑夜蛾，炭色翅膜间点缀炽橙眼斑，羽状触须灵敏捕捉余烬热流。',
  category: 'fauna',
  subCategory: 'ambient_volcanic_insect',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'volcanic', 'moth', 'cinder_charred_thicket', 'ambient_critter']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  buildAtomicBuffers,
  createInstance,
});

export default ASSET_ENTRY;
