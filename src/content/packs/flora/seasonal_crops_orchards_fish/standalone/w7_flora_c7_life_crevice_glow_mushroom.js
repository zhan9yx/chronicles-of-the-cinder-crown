/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/standalone/w7_flora_c7_life_crevice_glow_mushroom.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c7_life_crevice_glow_mushroom (Crevice Glow Mushroom).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_life_crevice_glow_mushroom';

export const spec = Object.freeze({
  id: entryId,
  name: 'Crevice Glow Mushroom',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'mushroom',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'mushroom']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.57, 1.84, 1.49]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.57, 1.84, 1.49]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.06,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 839,
});

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(52, 48, 52, VS);

  g.materialKeys = [];
  g._matIndexByKey.clear();
  const lod1 = (ctx.lodLevel ?? 0) >= 1;

  const vHash = (x, y, z) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
    h = (h ^ (h >>> 13)) >>> 0;
    h = Math.imul(h, 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const rockNoise = (x, y, z, seed = 0) =>
    Math.sin(x * 0.19 + z * 0.16 + seed) * 0.38 +
    Math.cos(y * 0.23 - x * 0.17 + seed * 1.4) * 0.3 +
    Math.sin(z * 0.31 + y * 0.25 - seed * 0.9) * 0.2 +
    Math.cos(x * 0.45 + z * 0.39 + y * 0.33) * 0.12;

  const slateColors = [0x232a32, 0x2c343e, 0x37414d, 0x45515f, 0x566270];
  const mossColors = [0x1b473e, 0x245e50, 0x2f7561, 0x448d72];

  const stampBoulder = (cx, cy, cz, rx, ry, rz, seed) => {
    const x0 = Math.max(1, Math.floor(cx - rx - 2));
    const x1 = Math.min(50, Math.ceil(cx + rx + 2));
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(46, Math.ceil(cy + ry + 2));
    const z0 = Math.max(1, Math.floor(cz - rz - 2));
    const z1 = Math.min(50, Math.ceil(cz + rz + 2));
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const nz = (z - cz) / rz;
          const baseWiden = ny < 0 ? 1.0 + Math.min(0.3, -ny * 0.34) : Math.max(0.7, 1.0 - ny * 0.26);
          const d = Math.sqrt((nx / baseWiden) ** 2 + ny * ny + (nz / baseWiden) ** 2);
          if (d + rockNoise(x, y, z, seed) * 0.16 > 1.0) continue;
          const h = vHash(x, y, z);
          const mN = rockNoise(x * 1.4, y, z * 1.4, seed + 4.1);
          if (ny > 0.35 && mN > 0.06) {
            g.set(x, y, z, mN > 0.45 ? mossColors[3] : mN > 0.22 ? mossColors[2] : mossColors[1], 'moss_tuft');
          } else {
            const shade = ny * 0.45 + Math.sin(y * 0.28 + x * 0.1 + seed) * 0.2 + h * 0.2;
            const sc =
              shade > 0.5 ? slateColors[4] :
              shade > 0.26 ? slateColors[3] :
              shade > 0.0 ? slateColors[2] :
              shade > -0.22 ? slateColors[1] : slateColors[0];
            g.set(x, y, z, sc, 'stone');
          }
        }
      }
    }
  };

  // Organic tapered boulder crevice base grounded flush at y = 0
  stampBoulder(26, 3, 26, 17, 6.2, 15, 0.7);
  stampBoulder(19, 10, 21, 9.5, 11, 9.0, 2.3);
  stampBoulder(34, 8, 23, 9.0, 8.5, 8.5, 3.8);
  stampBoulder(26, 6, 32, 10.5, 6.0, 7.5, 5.1);

  // Softly domed bioluminescent mushroom helper with curved tapering stem & radial underside gills
  const addGlowMushroom = (bx, by, bz, tx, topY, tz, capR, capH, isCyan, seed) => {
    const stemBaseR = Math.max(1.6, capR * 0.25);
    const stemTopR = Math.max(1.0, capR * 0.14);
    const steps = Math.max(12, Math.round(Math.hypot(tx - bx, topY - by, tz - bz) * 1.6));
    const midX = (bx + tx) * 0.5 + (isCyan ? -1.8 : 2.0);
    const midY = by + (topY - by) * 0.54;
    const midZ = (bz + tz) * 0.5 + (seed % 2 === 0 ? 1.6 : -1.4);

    const stemLight = isCyan ? 0xd5e9ee : 0xe8ddc8;
    const stemMid = isCyan ? 0xa3bdc6 : 0xc4b397;
    const stemBase = isCyan ? 0x5c727d : 0x7a6d5a;

    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const omt = 1 - t;
      const px = omt * omt * bx + 2 * omt * t * midX + t * t * tx;
      const py = omt * omt * by + 2 * omt * t * midY + t * t * (topY - 1);
      const pz = omt * omt * bz + 2 * omt * t * midZ + t * t * tz;
      const flare = t < 0.22 ? (1 - t / 0.22) * 0.6 : 0;
      const r = stemBaseR * (1 - t) + stemTopR * t + flare;
      const rc = Math.ceil(r);
      for (let dz = -rc; dz <= rc; dz += 1) {
        for (let dx = -rc; dx <= rc; dx += 1) {
          if (Math.hypot(dx, dz) <= r) {
            const ix = Math.round(px + dx);
            const iy = Math.round(py);
            const iz = Math.round(pz + dz);
            if (ix < 0 || ix >= 52 || iy < 0 || iy >= 48 || iz < 0 || iz >= 52) continue;
            const col = t > 0.72 ? stemLight : t > 0.28 ? stemMid : stemBase;
            g.set(ix, iy, iz, col, t > 0.8 ? 'glaze' : 'fungus_stem');
          }
        }
      }
    }

    const capDeep = isCyan ? 0x1e8eb8 : 0xc96b0e;
    const capMid = isCyan ? 0x45ccf0 : 0xf59f18;
    const capGlow = isCyan ? 0x9cf3ff : 0xffd257;
    const capCore = isCyan ? 0xe0fcff : 0xfff0a6;
    const gillBright = isCyan ? 0xc2f6ff : 0xffe494;
    const gillShade = isCyan ? 0x5ab7cf : 0xd98a22;

    const rMax = Math.ceil(capR + 1);
    const gillCount = Math.max(9, Math.round(capR * 1.5));
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const ripple = Math.sin(ang * 5 + seed) * 0.06;
        const normR = Math.hypot(dx, dz) / Math.max(1, capR * (1 + ripple));
        if (normR > 1.0) continue;

        const domeH = Math.sqrt(Math.max(0, 1 - normR * normR)) * capH;
        const innerConcave = Math.max(0, 1 - normR) * 0.9;
        const rimDrop = normR > 0.78 ? -((normR - 0.78) / 0.22) * 0.9 : 0;
        const yBot = Math.round(topY - 1 + innerConcave * 0.6 + rimDrop);
        const yTop = Math.round(topY + domeH + rimDrop * 0.4);
        const ix = Math.round(tx + dx);
        const iz = Math.round(tz + dz);
        if (ix < 0 || ix >= 52 || iz < 0 || iz >= 52) continue;

        const gillWave = Math.sin(ang * gillCount + seed * 0.5);
        const isGillRib = normR > 0.16 && normR < 0.94 && gillWave > 0.15;
        if (yBot >= 0 && yBot < 48) {
          g.set(ix, yBot, iz, isGillRib ? gillBright : gillShade, isGillRib ? 'emissive_rune' : 'glaze');
        }
        for (let y = Math.max(0, yBot + 1); y <= Math.min(47, yTop); y += 1) {
          const isOuter = y >= yTop - 1 || normR > 0.84;
          if (!isOuter && y > yBot + 1) continue;
          const h = vHash(ix, y, iz);
          const elev = (y - yBot) / Math.max(1, yTop - yBot);
          let col;
          let mat = 'glaze';
          if (normR < 0.24 && elev > 0.72) {
            col = capCore;
            mat = 'emissive_rune';
          } else if (h > 0.9 && normR > 0.18 && normR < 0.78 && elev > 0.45) {
            col = capCore;
            mat = 'emissive_rune';
          } else if (normR < 0.56 && elev > 0.58) {
            col = capGlow;
            mat = 'emissive_rune';
          } else if (normR < 0.86 && elev > 0.25) {
            col = capMid;
            mat = 'emissive_rune';
          } else {
            col = capDeep;
          }
          g.set(ix, y, iz, col, mat);
        }
      }
    }
  };

  const caps = [
    [24, 15, 22, 23, 35, 25, 9.2, 6.8, true, 1],
    [33, 12, 24, 36, 27, 27, 7.2, 5.4, false, 2],
    [18, 12, 28, 15, 24, 32, 6.8, 5.0, true, 3],
    [28, 8, 32, 29, 20, 36, 5.8, 4.4, false, 4],
    [20, 7, 19, 17, 21, 16, 5.4, 4.0, true, 5],
  ];
  const capCount = lod1 ? 3 : caps.length;
  for (let i = 0; i < capCount; i += 1) {
    const [bx, by, bz, tx, topY, tz, cr, ch, isCyan, seed] = caps[i];
    addGlowMushroom(bx, by, bz, tx, topY, tz, cr, ch, isCyan, seed);
  }

  return finish(id, g, ctx);
}

export default build;
