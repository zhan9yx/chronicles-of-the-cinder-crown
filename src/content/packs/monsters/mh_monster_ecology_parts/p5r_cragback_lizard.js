/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_cragback_lizard.js
 * Phase 5 Wave P5A03 Craft - c6_mhe_part_cragback_lizard (岩背蜥层叠背甲棘片素材 / Cragback Lizard Part).
 * High-precision hard-surface micro-voxel monster dorsal carapace specimen sculpted at 1/80m
 * (0.0125m) grain: three interlocking shingled rocky carapace plate tiers with scalloped flanks,
 * jagged serrated basalt dorsal ridge spines with ochre-red mineral fissure cracks and glinting
 * crystallized iron-ore veins (`metallic_forged`), arched dark-umber keratinous inner bone-plate
 * underside with pale cartilage seams, and twin hunter-riveted copper-bronze binding straps
 * resting stably on y = 0 (minY = 0, groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_part_cragback_lizard';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 50;
const DIM_Y = 34;
const DIM_Z = 64;

const CX = 25;
const CZ = 32;

const SIZE_M = Object.freeze([0.5626, 0.4125, 0.7]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'carvable_trophy', 'cragback_lizard', 'carapace_plate', 'portable']),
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
  category: 'monster_part',
  style: 'mh_ecology_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Basalt & weathered rocky crag carapace plates
  basaltDark: 0x22252b,
  cragDeep: 0x343840,
  cragDark: 0x494d54,
  cragMid: 0x636870,
  cragLight: 0x858a91,
  cragDust: 0xa8a396,

  // Ochre-red volcanic mineral fissure veins
  ochreDeep: 0x75351e,
  ochreMid: 0xa84c28,
  ochreBright: 0xd46a35,

  // Inner curved dark-umber keratinous bone plate & pale cartilage seams
  keratinDeep: 0x2b1d14,
  keratinMid: 0x4a3324,
  keratinWarm: 0x6b4b35,
  boneCream: 0xc9b99b,
  bonePale: 0xe3d6bd,

  // Crystallized iron-ore mineral seams (metallic_forged)
  oreSteel: 0x526173,
  oreBright: 0x9bb0c7,

  // Riveted copper-bronze hunter specimen binding straps (metallic_forged)
  copperDark: 0x6e3b1f,
  copperMid: 0xb06133,
  copperBright: 0xdc854b,
  brassRivet: 0xebd078,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return (h ^ (h >> 16)) >>> 0;
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);

  // =========================================================================
  // 1. ARCHED SHIELD-SHAPED KERATINOUS UNDERSHELL & THREE SHINGLED ROCKY TIERS
  // =========================================================================
  // Three overlapping imbricated carapace plate tiers along Z:
  // Tier 0 (front): z = 4..25, Tier 1 (mid): z = 20..44, Tier 2 (rear): z = 38..59
  for (let z = 4; z <= 59; z += 1) {
    const nz = (z - CZ) / 27.5; // -1..+1 along spine
    const zEnv = Math.max(0, 1 - nz * nz * 0.88);
    // Scalloped lateral armor lobes along the 3 plate boundaries
    const lobeWave = Math.sin((z - 4) * 0.34) * 1.8;
    const halfW = Math.max(4, Math.round(20.5 * Math.sqrt(zEnv) + lobeWave));

    // Determine shingled plate tier step height (creates bold imbricated step ledges)
    let tierStep = 0;
    let isTierEdge = false;
    if (z <= 22) {
      tierStep = ((z - 4) / 18) * 2.4;
      isTierEdge = z >= 20;
    } else if (z <= 41) {
      tierStep = 1.2 + ((z - 22) / 19) * 2.8;
      isTierEdge = z >= 39 || z === 23;
    } else {
      tierStep = 0.6 + ((z - 41) / 18) * 2.2;
      isTierEdge = z === 42 || z >= 57;
    }

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const nx = dx / Math.max(1, halfW);
      const xArch = Math.max(0, 1 - nx * nx);

      // Vaulted hollow underside: perimeter skirt touches y = 0, center arches up to y = 7..9
      const underY = Math.round(xArch * zEnv * 8.2);
      // Outer rocky shell thickness: thick armored dorsal plates tapering to beveled skirt rim
      const rockThick = Math.round(4.5 + xArch * 4.2 + tierStep);
      const topY = underY + rockThick;

      // Sculpted crag strata & ochre fissure veins
      const distFromSpine = Math.abs(dx);
      const veinWave = Math.sin(z * 0.28 + dx * 0.19) + Math.cos(z * 0.14 - dx * 0.31);
      const isOchreCrack = Math.abs(veinWave) < 0.16 && distFromSpine >= 3 && distFromSpine <= halfW - 2;
      const isOreVein = Math.abs(veinWave - 0.85) < 0.11 && distFromSpine >= 5 && distFromSpine <= halfW - 3;

      for (let y = underY; y <= topY; y += 1) {
        if (y < 0 || y >= DIM_Y) continue;
        const depthFromTop = topY - y;
        const h = hash3(CX + dx, y, z) & 15;

        if (y <= underY + 1) {
          // Inner arched dark-brown keratinous bone plate with pale cartilage rib seams
          const isBoneRib = (z % 9 === 0 || Math.abs(dx) <= 1) && y === underY;
          if (isBoneRib) {
            g.set(CX + dx, y, z, (h & 1) === 0 ? PAL.bonePale : PAL.boneCream, 1);
          } else {
            const kCol = y === underY ? PAL.keratinDeep : (h < 5 ? PAL.keratinWarm : PAL.keratinMid);
            g.set(CX + dx, y, z, kCol, 1);
          }
        } else if (depthFromTop === 0) {
          // Outer weathered crag armor surface
          if (isOreVein) {
            g.set(CX + dx, y, z, (h & 1) === 0 ? PAL.oreBright : PAL.oreSteel, 'forged_metal');
          } else if (isOchreCrack) {
            g.set(CX + dx, y, z, h < 6 ? PAL.ochreBright : PAL.ochreMid, 1);
          } else if (isTierEdge || Math.abs(dx) >= halfW - 1) {
            g.set(CX + dx, y, z, h < 6 ? PAL.cragDust : PAL.cragLight, 1);
          } else if (distFromSpine <= 4) {
            g.set(CX + dx, y, z, h < 5 ? PAL.basaltDark : PAL.cragDeep, 1);
          } else {
            const rCol = h < 3 ? PAL.cragDust : (h < 7 ? PAL.cragLight : (h < 12 ? PAL.cragMid : PAL.cragDark));
            g.set(CX + dx, y, z, rCol, 1);
          }
        } else if (depthFromTop === 1 && isOchreCrack) {
          g.set(CX + dx, y, z, PAL.ochreDeep, 1);
        } else {
          // Interior rocky strata
          const sCol = ((y + z) & 2) === 0 ? PAL.cragDark : PAL.cragDeep;
          g.set(CX + dx, y, z, sCol, 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. SERRATED BASALT DORSAL RIDGE SPINES & FLANKING OSTEODERM STUDS
  // =========================================================================
  const spines = [
    { z0: 11, h: 9, w: 3, sweep: 3 },
    { z0: 21, h: 12, w: 4, sweep: 4 },
    { z0: 32, h: 14, w: 4, sweep: 4 },
    { z0: 43, h: 11, w: 4, sweep: 4 },
    { z0: 52, h: 8, w: 3, sweep: 3 },
  ];

  for (const sp of spines) {
    const baseZ = sp.z0;
    const nz = (baseZ - CZ) / 27.5;
    const zEnv = Math.max(0.2, 1 - nz * nz * 0.88);
    const baseY = Math.round(zEnv * 8.2 + 9.5);

    for (let dy = 0; dy <= sp.h; dy += 1) {
      const t = dy / sp.h;
      const curZ = Math.round(baseZ + t * sp.sweep);
      const radX = Math.max(0, Math.round(sp.w * (1 - t * 0.78)));
      const radZ = Math.max(0, Math.round((sp.w + 1) * (1 - t * 0.72)));

      for (let dz = -radZ; dz <= radZ; dz += 1) {
        for (let dx = -radX; dx <= radX; dx += 1) {
          // Faceted diamond-crag dorsal spine cross-section
          if (Math.abs(dx) * 1.1 + Math.abs(dz) * 0.85 > Math.max(1, radX + radZ * 0.45)) continue;
          const py = baseY + dy;
          if (py >= DIM_Y) continue;

          if (dy >= sp.h - 2) {
            // Crystallized metallic ore-tip crest on dorsal spines
            g.set(CX + dx, py, curZ + dz, dy === sp.h ? PAL.oreBright : PAL.oreSteel, 'forged_metal');
          } else if (dy <= 2 && (Math.abs(dx) === radX || dz === -radZ)) {
            // Ochre-red magmatic fissure at spine root
            g.set(CX + dx, py, curZ + dz, dy === 0 ? PAL.ochreBright : PAL.ochreDeep, 1);
          } else {
            const isRidgeEdge = dx === 0 || Math.abs(dz) === radZ;
            const col = isRidgeEdge ? PAL.cragLight : ((dy + dx) & 1) === 0 ? PAL.basaltDark : PAL.cragDeep;
            g.set(CX + dx, py, curZ + dz, col, 1);
          }
        }
      }
    }
  }

  // Secondary lateral osteoderm crag knuckles along both carapace flanks
  const flankKnuckles = [
    [10, 17, 4], [-10, 17, 4],
    [13, 30, 5], [-13, 30, 5],
    [11, 45, 4], [-11, 45, 4],
  ];
  for (const [ox, oz, kh] of flankKnuckles) {
    const nz = (oz - CZ) / 27.5;
    const zEnv = Math.max(0.2, 1 - nz * nz * 0.88);
    const halfW = Math.max(4, Math.round(20.5 * Math.sqrt(zEnv)));
    const nx = ox / halfW;
    const xArch = Math.max(0, 1 - nx * nx);
    const baseY = Math.round(xArch * zEnv * 8.2 + 6.5);
    const sx = ox > 0 ? 1 : -1;

    for (let dy = 0; dy <= kh; dy += 1) {
      const r = Math.max(0, Math.round(2.4 * (1 - dy / (kh + 1))));
      const px = CX + ox + Math.round(sx * dy * 0.45);
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dz * dz > r * r + 0.5) continue;
          const col = dy === kh ? PAL.oreBright : (dy === 0 ? PAL.ochreMid : (dy > kh - 2 ? PAL.cragDust : PAL.cragDark));
          g.set(px + dx, baseY + dy, oz + dz, col, dy === kh ? 'forged_metal' : 1);
        }
      }
    }
  }

  // =========================================================================
  // 3. HUNTER'S RIVETED COPPER-BRONZE SPECIMEN BINDING STRAPS (z = 23..25, 40..42)
  // =========================================================================
  for (const bz of [24, 41]) {
    const nz = (bz - CZ) / 27.5;
    const zEnv = Math.max(0.2, 1 - nz * nz * 0.88);
    const lobeWave = Math.sin((bz - 4) * 0.34) * 1.8;
    const halfW = Math.max(4, Math.round(20.5 * Math.sqrt(zEnv) + lobeWave));

    for (let dx = -halfW - 1; dx <= halfW + 1; dx += 1) {
      // Strap wraps around outer flanks & inner arch, passing neatly under the central dorsal spines
      const clampedDx = Math.max(-halfW, Math.min(halfW, dx));
      const nx = clampedDx / Math.max(1, halfW);
      const xArch = Math.max(0, 1 - nx * nx);
      const underY = Math.round(xArch * zEnv * 8.2);
      const tierStep = bz < 30 ? 2.0 : 2.5;
      const topY = underY + Math.round(4.5 + xArch * 4.2 + tierStep);

      for (let dz = -1; dz <= 1; dz += 1) {
        const isEdge = Math.abs(dz) === 1;
        // Inner underside strap loop
        const iy = Math.max(0, underY - 1);
        g.set(CX + dx, iy, bz + dz, isEdge ? PAL.copperDark : PAL.copperMid, 'forged_metal');

        // Outer top strap loop (only outside the spine ridge base |dx| >= 4)
        if (Math.abs(dx) >= 4 && Math.abs(dx) <= halfW) {
          const oy = topY + 1;
          if (oy < DIM_Y) {
            const isRivet = dz === 0 && (Math.abs(dx) === 7 || Math.abs(dx) === 13 || Math.abs(dx) === halfW - 1);
            const col = isRivet ? PAL.brassRivet : (isEdge ? PAL.copperDark : PAL.copperBright);
            g.set(CX + dx, oy, bz + dz, col, 'forged_metal');
          }
        }
        // Vertical side clasp connecting underside & topside strap on outer flank rim
        if (Math.abs(dx) >= halfW) {
          for (let y = iy; y <= topY + 1; y += 1) {
            if (y >= 0 && y < DIM_Y) {
              g.set(CX + dx, y, bz + dz, dz === 0 ? PAL.brassRivet : PAL.copperMid, 'forged_metal');
            }
          }
        }
      }
    }
  }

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
  name: '岩背蜥层叠背甲棘片素材',
  nameEn: 'Cragback Lizard Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
