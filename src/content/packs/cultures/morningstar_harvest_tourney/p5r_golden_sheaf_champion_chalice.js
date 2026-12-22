/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p5r_golden_sheaf_champion_chalice.js
 * Phase 5 S-tier Morningstar Harvest Tourney relic: Golden Sheaf Champion Chalice
 * Wave-10C P0 Scale Polish: rescaled from giant 0.425m urn to authentic handheld/mantel 0.200m chalice
 * at engine VS = 0.005m (40 voxels tall), 100% dry hollow bowl, zero static liquid, zero matte_voxel.
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 0.005;
const DEFAULT_ID = 'c4_ms_relic_golden_sheaf_champion_chalice';

const SIZE_M = Object.freeze([0.165, 0.20, 0.11]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'chalice', 'trophy', 'golden_sheaf', 'morningstar_tourney', 'portable']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic_artifact',
  subcategory: 'champion_chalice',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([]),
});

const MAT_GLAZE = 'glaze';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';

const PAL = Object.freeze({
  goldHighlight: 0xfff3b8,
  goldBright: 0xf7d768,
  goldMid: 0xe3b43b,
  goldWarm: 0xc79124,
  bronzeLight: 0xa6731e,
  bronzeMid: 0x825517,
  bronzeDeep: 0x5c390f,
  bronzeShadow: 0x3d2409,
  patinaDark: 0x291a0d,
  rubyDeep: 0x7f131b,
  rubyMid: 0xb91c1c,
  rubyBright: 0xe63946,
  amberBright: 0xf59e0b,
  amberGlow: 0xfde047,
  enamelDeep: 0x172e6e,
  enamelMid: 0x1e3a8a,
});

function setV(g, x, y, z, color, mat = MAT_FORGED) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function sweepTube3D(g, pts, r0, r1, colorFn, mat = MAT_FORGED, stepsPerSeg = 14) {
  const segs = pts.length - 1;
  for (let s = 0; s < segs; s += 1) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    for (let k = 0; k <= stepsPerSeg; k += 1) {
      const lt = k / stepsPerSeg;
      const gt = (s + lt) / segs;
      const px = x0 + (x1 - x0) * lt;
      const py = y0 + (y1 - y0) * lt;
      const pz = z0 + (z1 - z0) * lt;
      const rad = r0 + (r1 - r0) * gt;
      for (let ix = Math.floor(px - rad - 0.5); ix <= Math.ceil(px + rad + 0.5); ix += 1) {
        for (let iy = Math.floor(py - rad - 0.5); iy <= Math.ceil(py + rad + 0.5); iy += 1) {
          for (let iz = Math.floor(pz - rad - 0.5); iz <= Math.ceil(pz + rad + 0.5); iz += 1) {
            const dx = (ix - px) / Math.max(0.5, rad);
            const dy = (iy - py) / Math.max(0.5, rad);
            const dz = (iz - pz) / Math.max(0.5, rad);
            if (dx * dx + dy * dy + dz * dz <= 1.04) {
              const col = typeof colorFn === 'function' ? colorFn(ix, iy, iz, gt) : colorFn;
              setV(g, ix, iy, iz, col, mat);
            }
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(36, 42, 26, VS);
  const cx = 18;
  const cz = 13;

  // 1. Octalobed stepped pedestal foot (y = 0..7)
  const footR = [8.6, 8.8, 7.8, 7.0, 6.0, 4.9, 4.0, 3.3];
  for (let y = 0; y <= 7; y += 1) {
    const baseR = footR[y];
    const lobeAmp = y <= 4 ? 0.11 : 0.04;
    for (let x = cx - 10; x <= cx + 10; x += 1) {
      for (let z = cz - 10; z <= cz + 10; z += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        const theta = Math.atan2(z - cz, x - cx);
        const lobe = Math.cos(8 * theta);
        const localR = baseR * (1 + lobeAmp * lobe);
        if (dist > localR) continue;
        let col = PAL.goldMid;
        let mat = MAT_FORGED;
        if (y === 0) col = dist > localR - 1.1 ? PAL.bronzeDeep : PAL.patinaDark;
        else if (y === 1 && lobe < -0.25 && dist > localR - 1.1) { col = PAL.enamelMid; mat = MAT_GLAZE; }
        else if (lobe > 0.4 && dist > localR - 1.2) col = PAL.goldHighlight;
        else if (lobe < -0.4 && dist > localR - 1.2) col = PAL.bronzeDeep;
        else col = PAL.goldBright;
        setV(g, x, y, z, col, mat);
      }
    }
  }
  for (let k = 0; k < 8; k += 1) {
    const rad = (k * Math.PI) / 4;
    const isRuby = k % 2 === 0;
    setV(g, cx + Math.cos(rad) * 7.2, 3, cz + Math.sin(rad) * 7.2, isRuby ? PAL.rubyBright : PAL.amberGlow, isRuby ? MAT_CRYSTAL : MAT_RUNE);
  }

  // 2. Twisted wheat-sheaf stem & faceted knop (y = 8..18)
  for (let y = 8; y <= 18; y += 1) {
    let baseR = 2.6;
    if (y >= 11 && y <= 15) baseR = 2.5 + Math.sin(((y - 11) / 4) * Math.PI) * 2.1;
    else if (y >= 16) baseR = 2.6 + (y - 15) * 0.45;
    for (let x = cx - 6; x <= cx + 6; x += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        const theta = Math.atan2(z - cz, x - cx);
        const twist = Math.cos(6 * theta + y * 0.55);
        if (dist > baseR + twist * 0.35) continue;
        const col = twist > 0.45 ? PAL.goldHighlight : twist < -0.45 ? PAL.bronzeDeep : PAL.goldMid;
        setV(g, x, y, z, col, MAT_FORGED);
      }
    }
  }
  for (let k = 0; k < 4; k += 1) {
    const rad = (k * Math.PI) / 2;
    setV(g, cx + Math.cos(rad) * 4.7, 13, cz + Math.sin(rad) * 4.7, k % 2 === 0 ? PAL.amberGlow : PAL.rubyBright, k % 2 === 0 ? MAT_RUNE : MAT_CRYSTAL);
  }

  // 3. Repousse hollowed chalice bowl (y = 18..39 => 40 voxels tall = 0.200m)
  const outerR = (y) => {
    if (y <= 25) return 3.6 + Math.sin(((y - 18) / 7) * Math.PI * 0.5) * 5.0;
    if (y <= 34) return 8.6 + ((y - 25) / 9) * 0.6;
    return 9.2 + Math.pow((y - 34) / 5, 1.35) * 1.4;
  };
  for (let y = 18; y <= 39; y += 1) {
    const baseR = outerR(y);
    for (let x = cx - 12; x <= cx + 12; x += 1) {
      for (let z = cz - 12; z <= cz + 12; z += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        const theta = Math.atan2(z - cz, x - cx);
        const wave = Math.cos(12 * theta + ((y & 1) ? 0.3 : -0.3));
        const localR = baseR + (y >= 26 && y <= 33 ? wave * 0.35 : y === 39 ? 0.25 : 0);
        if (dist > localR) continue;
        let col = PAL.goldMid;
        let mat = MAT_FORGED;
        if (y === 25 || y === 34) {
          col = Math.cos(16 * theta) > 0 ? PAL.enamelMid : PAL.enamelDeep;
          mat = MAT_GLAZE;
        } else if (y === 39 || y === 37) {
          col = PAL.goldHighlight;
        } else if (wave > 0.4 && dist > localR - 1.1) {
          col = PAL.goldBright;
        } else if (wave < -0.4 && dist > localR - 1.1) {
          col = PAL.bronzeMid;
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }
  // Hollow dry bowl cavity (100% empty, zero static wine/water)
  for (let y = 21; y <= 39; y += 1) {
    const innerR = Math.max(0, outerR(y) - 1.75);
    for (let x = cx - 10; x <= cx + 10; x += 1) {
      for (let z = cz - 10; z <= cz + 10; z += 1) {
        if (Math.hypot(x - cx, z - cz) <= innerR) clearV(g, x, y, z);
      }
    }
  }
  // Front & back ruby-amber morningstar emblems
  for (const sz of [-1, 1]) {
    const zSurf = Math.round(cz + sz * 9.5);
    setV(g, cx, 30, zSurf, PAL.amberGlow, MAT_RUNE);
    setV(g, cx - 1, 30, zSurf, PAL.rubyBright, MAT_CRYSTAL);
    setV(g, cx + 1, 30, zSurf, PAL.rubyBright, MAT_CRYSTAL);
    setV(g, cx, 29, zSurf, PAL.rubyMid, MAT_CRYSTAL);
    setV(g, cx, 31, zSurf, PAL.rubyMid, MAT_CRYSTAL);
  }

  // 4. Twin golden wheat-sheaf scroll handles (±X)
  for (const s of [-1, 1]) {
    sweepTube3D(
      g,
      [
        [cx + s * 6.5, 21, cz],
        [cx + s * 11.2, 20.5, cz],
        [cx + s * 14.5, 25, cz],
        [cx + s * 15.0, 31, cz],
        [cx + s * 13.5, 36, cz],
        [cx + s * 10.5, 36.8, cz],
        [cx + s * 8.8, 35.2, cz],
      ],
      1.15,
      1.05,
      (x, y, z, t) => (t > 0.35 && t < 0.78 ? PAL.goldHighlight : PAL.goldBright),
      MAT_FORGED,
      12
    );
    setV(g, cx + s * 12.2, 36.5, cz, PAL.amberGlow, MAT_RUNE);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export const buildVisual = build;

export default {
  id: DEFAULT_ID,
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
};
