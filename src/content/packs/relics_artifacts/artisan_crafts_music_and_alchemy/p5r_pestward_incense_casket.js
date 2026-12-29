/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_pestward_incense_casket.js
 * Phase 5 Wave P5A15 - c8_art_pestward_incense_casket (驱虫熏香铜匣 / Pestward Incense Casket)
 *
 * Pure hard-surface micro-voxel artisan heirloom (VS = 0.005m, groundOffsetY === 0):
 * - Four-footed cloud-scroll antique bronze rectangular incense casket with verdigris recessed
 *   reliefs, burnished gilded-gold corner moldings, and twin side beast-mask drop-ring handles
 *   (forged_metal, ring centers carved via g.clear()), firmly grounded at y = 0.
 * - Hollowed interior firebox (g.clear()) holding a mounded pale-grey incense ash bed and
 *   smoldering mugwort-herbal pestward incense cakes with glowing warm-red embers (emissive_rune).
 * - Hip-arched bronze lid pierced with true openwork diamond-floral smoke lattice vents carved
 *   via g.clear(), gilded ridge ribs, front ruyi clasp, and openwork gilded cloud-lotus finial.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_pestward_incense_casket';
export const entryId = id;

const VS = 0.005; // 5mm tabletop bronze censer micro-voxel scale
const SIZE_M = Object.freeze([0.345, 0.290, 0.225]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'incense_casket',
      'bronze_censer',
      'alchemy_curio',
    ]),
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
  category: 'relic',
  subcategory: 'artisan_curio',
  functionalSlotType: 'pestward_incense_censer',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.58 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.14, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    }),
  ]),
});

const MAT_SOLID = 'soil';
const MAT_METAL = 'brass';
const MAT_RUNE = 'emissive_rune';

// 21-shade patinated antique bronze, verdigris relief, gilded gold trim, incense ash, herbal cakes & warm embers
const PAL = Object.freeze({
  // Patinated antique bronze body & arched lid (forged_metal)
  bronzeVoid: 0x292119,
  bronzeDark: 0x453626,
  bronzeMid: 0x695239,
  bronzeLight: 0x8f714e,

  // Verdigris oxidation nestled inside carved cloud-scroll reliefs
  patinaDeep: 0x2f5e53,
  patinaMid: 0x4a8778,

  // Burnished gilded-gold corner moldings, beast masks & lattice ribs (forged_metal)
  goldDeep: 0x8c6618,
  goldMid: 0xc79428,
  goldBright: 0xf0c248,
  goldGlint: 0xffe382,

  // Sculpted pale-grey incense ash bed
  ashDark: 0x7a7672,
  ashMid: 0xa8a39c,
  ashLight: 0xd4cfc7,

  // Compressed mugwort & sandalwood pestward herbal incense cakes
  herbChar: 0x26291c,
  herbDark: 0x3b4229,
  herbOlive: 0x55613a,
  herbBark: 0x4a3425,

  // Smoldering warm-red incense ember coals (emissive_rune)
  emberCrimson: 0x9e190b,
  emberRed: 0xdb3712,
  emberOrange: 0xff6e1f,
  emberBright: 0xffbf47,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 86;
  const H = 64;
  const D = 60;
  const cx = 43;
  const cz = 30;

  const g = grid(W, H, D, VS);
  g.materialKeys = ['soil'];
  g._matIndexByKey = new Map([['soil', 1]]);
  _w7CraftPaint(g, 'timber');

  const put = (x, y, z, color, mat = MAT_SOLID) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, mat);
  };

  const clearAt = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.clear(ix, iy, iz);
  };

  const bronzeShade = (x, y, z, boost = 0) => {
    const n = hash3(x, y, z);
    if (boost > 0.65) return PAL.bronzeLight;
    if (boost < -0.3) return n > 0.5 ? PAL.bronzeDark : PAL.bronzeVoid;
    return n > 0.5 ? PAL.bronzeMid : PAL.bronzeDark;
  };

  // =========================================================================
  // 1. FOUR-FOOTED CLOUD-SCROLL ANTIQUE BRONZE CASKET BODY (y = 0..29)
  // =========================================================================
  const x0 = 12;
  const x1 = 74;
  const z0 = 11;
  const z1 = 49;

  // Four curved ruyi cloud-scroll corner bronze feet firmly grounded at y = 0..7
  for (const [fx, sx] of [[x0 + 3, -1], [x1 - 3, 1]]) {
    for (const [fz, sz] of [[z0 + 3, -1], [z1 - 3, 1]]) {
      for (let y = 0; y <= 7; y += 1) {
        // Cabriole outward flare at y = 0..2, tucked ankle at y = 4, broad shoulder into base at y = 7
        const flare = y <= 2 ? 2.2 - y * 0.6 : (y >= 5 ? (y - 4) * 0.7 : 0);
        const rad = y <= 1 ? 3.8 : (y >= 6 ? 4.4 : 3.2);
        const px = fx + sx * flare;
        const pz = fz + sz * flare;
        for (let dz = -5; dz <= 5; dz += 1) {
          for (let dx = -5; dx <= 5; dx += 1) {
            if (Math.hypot(dx, dz) <= rad) {
              const isGiltToe = y <= 1 || y === 7;
              put(px + dx, y, pz + dz, isGiltToe ? PAL.goldMid : bronzeShade(px + dx, y, pz + dz, 0.2), MAT_METAL);
            }
          }
        }
      }
    }
  }

  // Rectangular bronze casket body with gilded stepped base molding & upper lip collar (y = 7..29)
  for (let y = 7; y <= 29; y += 1) {
    const out = (y === 8 || y === 9 || y === 28 || y === 29) ? 1 : 0;
    for (let z = z0 - out; z <= z1 + out; z += 1) {
      for (let x = x0 - out; x <= x1 + out; x += 1) {
        const onX = x === x0 - out || x === x1 + out;
        const onZ = z === z0 - out || z === z1 + out;
        const isCorner = (x <= x0 + 3 || x >= x1 - 3) && (z <= z0 + 3 || z >= z1 - 3);
        const isGiltTrim = (y === 8 || y === 28 || y === 29) && (onX || onZ);

        if (isGiltTrim) {
          put(x, y, z, y === 29 ? PAL.goldBright : PAL.goldMid, MAT_METAL);
        } else if (isCorner && (onX || onZ)) {
          // Gilded-gold corner rib columns
          const isStud = (y === 13 || y === 23);
          put(x, y, z, isStud ? PAL.goldGlint : PAL.goldDeep, MAT_METAL);
        } else if ((onX || onZ) && y >= 11 && y <= 25) {
          // Carved cloud-scroll key-fret relief band along outer bronze walls with verdigris recesses
          const u = onZ ? (x - x0) : (z - z0);
          const v = y - 11;
          const cloudWave = Math.sin(u * 0.55) * Math.cos(v * 0.45);
          const isCloudRidge = cloudWave > 0.35;
          const isPatinaRecess = cloudWave < -0.45;
          if (isPatinaRecess) {
            put(x, y, z, hash3(x, y, z) > 0.5 ? PAL.patinaMid : PAL.patinaDeep, 'brass');
          } else if (isCloudRidge) {
            put(x, y, z, PAL.goldMid, MAT_METAL);
          } else {
            put(x, y, z, bronzeShade(x, y, z, 0.1), MAT_METAL);
          }
        } else {
          put(x, y, z, bronzeShade(x, y, z, -0.15), MAT_METAL);
        }
      }
    }
  }

  // Twin side beast-mask drop-ring handles (双侧兽环提耳, left x = x0 - 1, right x = x1 + 1)
  for (const [bx, dir] of [[x0 - 1, -1], [x1 + 1, 1]]) {
    // Chased gilded beast-head boss (y = 18..25, z = cz ± 4)
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dy = -3; dy <= 4; dy += 1) {
        if (Math.hypot(dz / 4.2, dy / 3.8) <= 1.0) {
          const isEye = dy === 1 && Math.abs(dz) === 2;
          const isSnout = dy <= 0 && Math.abs(dz) <= 1;
          put(bx, 21 + dy, cz + dz, isEye ? PAL.goldGlint : (isSnout ? PAL.goldBright : PAL.goldMid), MAT_METAL);
          if (isSnout || dy === 2) {
            put(bx + dir, 21 + dy, cz + dz, PAL.goldBright, MAT_METAL);
          }
        }
      }
    }
    // Heavy circular bronze drop-ring hanging from beast snout (center cleared via g.clear())
    const ringCy = 15;
    for (let a = 0; a < 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const ry = ringCy + Math.sin(ang) * 5.2;
      const rz = cz + Math.cos(ang) * 5.2;
      put(bx + dir * 2, ry, rz, a % 4 === 0 ? PAL.goldGlint : PAL.goldMid, MAT_METAL);
      put(bx + dir * 1, ry, rz, PAL.goldDeep, MAT_METAL);
    }
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        if (Math.hypot(dy, dz) <= 3.1) {
          clearAt(bx + dir * 2, ringCy + dy, cz + dz);
        }
      }
    }
  }

  // Front ruyi-cloud gilded clasp lock-plate centered on front wall (z = z1 + 1, y = 23..31)
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dy = -4; dy <= 3; dy += 1) {
      if (Math.hypot(dx / 5.2, dy / 3.8) <= 1.0) {
        const isCenter = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
        put(cx + dx, 27 + dy, z1 + 2, isCenter ? PAL.goldGlint : PAL.goldBright, MAT_METAL);
      }
    }
  }

  // =========================================================================
  // 2. HOLLOW FIREBOX, MOUNDED INCENSE ASH BED & SMOLDERING HERB CAKES (y = 11..26)
  // =========================================================================
  // Carve deep interior censer chamber via g.clear()
  for (let y = 11; y <= 29; y += 1) {
    for (let z = z0 + 4; z <= z1 - 4; z += 1) {
      for (let x = x0 + 4; x <= x1 - 4; x += 1) {
        clearAt(x, y, z);
      }
    }
  }

  // Soft mounded white-grey incense ash bed (y = 11..20)
  for (let z = z0 + 4; z <= z1 - 4; z += 1) {
    for (let x = x0 + 4; x <= x1 - 4; x += 1) {
      const nx = (x - cx) / 26;
      const nz = (z - cz) / 15;
      const moundH = 15 + Math.round(Math.max(0, 1 - (nx * nx + nz * nz) * 0.75) * 4.5);
      for (let y = 11; y <= moundH; y += 1) {
        const n = hash3(x, y, z);
        const col = y === moundH
          ? (n > 0.45 ? PAL.ashLight : PAL.ashMid)
          : (n > 0.5 ? PAL.ashMid : PAL.ashDark);
        put(x, y, z, col, MAT_SOLID);
      }
    }
  }

  // Three smoldering mugwort-herbal pestward incense cakes with glowing warm-red embers (emissive_rune)
  const cakes = [
    { px: cx,      pz: cz,     r: 7.5, baseY: 19, h: 4 },
    { px: cx - 15, pz: cz - 1, r: 5.5, baseY: 18, h: 3 },
    { px: cx + 15, pz: cz + 1, r: 5.5, baseY: 18, h: 3 },
  ];
  for (const ck of cakes) {
    for (let dy = 0; dy <= ck.h; dy += 1) {
      const rSlice = ck.r * (1 - (dy / (ck.h + 1)) * 0.25);
      for (let dz = -8; dz <= 8; dz += 1) {
        for (let dx = -8; dx <= 8; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > rSlice) continue;
          const x = ck.px + dx;
          const y = ck.baseY + dy;
          const z = ck.pz + dz;
          // Spiraling glowing red-orange ember track smoldering across the top of each herbal cake
          const ang = Math.atan2(dz, dx);
          const spiral = Math.abs(Math.sin(d * 0.9 - ang * 1.5));
          const isEmber = dy >= ck.h - 1 && (d < 2.2 || (spiral > 0.78 && d < rSlice - 1.2));
          if (isEmber) {
            const col = d < 1.5 ? PAL.emberBright : (spiral > 0.92 ? PAL.emberOrange : (dy === ck.h ? PAL.emberRed : PAL.emberCrimson));
            put(x, y, z, col, MAT_RUNE);
          } else {
            const n = hash3(x, y, z);
            const col = dy === ck.h
              ? (n > 0.5 ? PAL.herbOlive : PAL.herbDark)
              : (n > 0.5 ? PAL.herbBark : PAL.herbChar);
            put(x, y, z, col, 'foliage');
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. HIP-ARCHED BRONZE LID WITH OPENWORK DIAMOND-FLORAL LATTICE VENTS (y = 29..56)
  // =========================================================================
  const lidBaseY = 29;
  const lidTopY = 48;
  const lidH = lidTopY - lidBaseY;

  // Build vaulted arched bronze lid shell (hollow interior)
  for (let y = lidBaseY; y <= lidTopY; y += 1) {
    const t = (y - lidBaseY) / lidH; // 0 = rim, 1 = vaulted crown
    // Graceful curved barrel-hip arch tapering cleanly inward as y rises
    const archCurve = Math.pow(t, 1.42);
    const lx0 = Math.round(x0 + archCurve * 11);
    const lx1 = Math.round(x1 - archCurve * 11);
    const lz0 = Math.round(z0 + archCurve * 11);
    const lz1 = Math.round(z1 - archCurve * 11);

    for (let z = lz0; z <= lz1; z += 1) {
      for (let x = lx0; x <= lx1; x += 1) {
        const distX = Math.min(x - lx0, lx1 - x);
        const distZ = Math.min(z - lz0, lz1 - z);
        const onShell = distX <= 2 || distZ <= 2 || y >= lidTopY - 2;
        if (!onShell) continue;

        const isHipRib = distX <= 2 && distZ <= 2;
        const isTopRidge = y >= lidTopY - 1 && (distZ <= 2 || distX <= 2);
        const isBaseCollar = y <= lidBaseY + 1;

        if (isHipRib || isTopRidge || isBaseCollar) {
          put(x, y, z, (isTopRidge || isHipRib) ? PAL.goldBright : PAL.goldMid, MAT_METAL);
        } else {
          put(x, y, z, bronzeShade(x, y, z, t * 0.45), MAT_METAL);
        }
      }
    }
  }

  // Carve authentic openwork diamond-floral smoke lattice windows (镂空菱花散烟窗格) via g.clear()!
  // Leaves crisp diagonal gilded-bronze diamond lattice bars with true see-through openings to the glowing embers!
  for (let y = lidBaseY + 3; y <= lidTopY - 3; y += 1) {
    const t = (y - lidBaseY) / lidH;
    const archCurve = Math.pow(t, 1.42);
    const lx0 = Math.round(x0 + archCurve * 11);
    const lx1 = Math.round(x1 - archCurve * 11);
    const lz0 = Math.round(z0 + archCurve * 11);
    const lz1 = Math.round(z1 - archCurve * 11);

    // Front & back arched slope diamond lattice cutouts
    for (let x = lx0 + 5; x <= lx1 - 5; x += 1) {
      const u = ((x - lx0) % 8 + 8) % 8;
      const v = ((y - lidBaseY) % 8 + 8) % 8;
      const diamond = Math.abs(u - 4) + Math.abs(v - 4);
      if (diamond <= 2) {
        // True pierced diamond aperture right through the arched lid wall
        for (let k = 0; k <= 3; k += 1) {
          clearAt(x, y, lz0 + k);
          clearAt(x, y, lz1 - k);
        }
      } else if (diamond === 3) {
        // Gilded-gold chased filigree trim bordering every pierced diamond aperture
        put(x, y, lz0, PAL.goldBright, MAT_METAL);
        put(x, y, lz1, PAL.goldBright, MAT_METAL);
      }
    }

    // Left & right arched gable diamond lattice cutouts
    for (let z = lz0 + 5; z <= lz1 - 5; z += 1) {
      const u = ((z - lz0) % 8 + 8) % 8;
      const v = ((y - lidBaseY) % 8 + 8) % 8;
      const diamond = Math.abs(u - 4) + Math.abs(v - 4);
      if (diamond <= 2) {
        for (let k = 0; k <= 3; k += 1) {
          clearAt(lx0 + k, y, z);
          clearAt(lx1 - k, y, z);
        }
      } else if (diamond === 3) {
        put(lx0, y, z, PAL.goldBright, MAT_METAL);
        put(lx1, y, z, PAL.goldBright, MAT_METAL);
      }
    }
  }

  // Top flat crown panel pierced with 3 decorative diamond-quatrefoil smoke vents via g.clear()
  for (const vx of [cx - 12, cx, cx + 12]) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.abs(dx) + Math.abs(dz);
        if (d <= 2 && vx !== cx) {
          clearAt(vx + dx, lidTopY, cz + dz);
          clearAt(vx + dx, lidTopY - 1, cz + dz);
          clearAt(vx + dx, lidTopY - 2, cz + dz);
        } else if (d === 3 && vx !== cx) {
          put(vx + dx, lidTopY, cz + dz, PAL.goldGlint, MAT_METAL);
        }
      }
    }
  }

  // Openwork gilded-bronze ruyi-cloud & lotus-bud lid finial handle (y = 48..57)
  for (let dx = -7; dx <= 7; dx += 1) {
    const u = dx / 7;
    const archY = lidTopY + 1 + Math.round(Math.cos(u * Math.PI * 0.5) * 5.2);
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dz) <= 1 || Math.abs(dx) >= 5) {
        put(cx + dx, archY, cz + dz, Math.abs(dx) <= 2 ? PAL.goldGlint : PAL.goldBright, MAT_METAL);
        put(cx + dx, archY - 1, cz + dz, PAL.goldMid, MAT_METAL);
      }
    }
  }
  // Carve crisp openwork arch hole under the finial bridge via g.clear()
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let y = lidTopY + 1; y <= lidTopY + 3; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        clearAt(cx + dx, y, cz + dz);
      }
    }
  }
  // Gilded lotus-bud pinnacle perched atop finial arch (y = 54..57)
  for (let dy = 0; dy <= 3; dy += 1) {
    const r = dy === 0 ? 2.2 : (dy === 1 ? 2.0 : (dy === 2 ? 1.4 : 0.7));
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          put(cx + dx, lidTopY + 6 + dy, cz + dz, dy >= 2 ? PAL.goldGlint : PAL.goldBright, MAT_METAL);
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});

function _w7CraftPaint(g, defaultPreset = 'timber') {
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
