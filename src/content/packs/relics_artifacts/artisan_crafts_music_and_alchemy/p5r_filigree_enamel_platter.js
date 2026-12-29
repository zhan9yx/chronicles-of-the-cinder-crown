/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_filigree_enamel_platter.js
 * Phase 5 Wave P5A13 - c8_art_filigree_enamel_platter (掐丝珐琅花丝银盘 / Filigree Enamel Platter)
 *
 * Pure hard-surface micro-voxel artisan heirloom (VS = 0.005m, groundOffsetY === 0):
 * - Carved rosewood and forged-brass folding display easel stand with arched stretcher, rear
 *   folding struts, and twin curved brass display cradle hooks (metallic_forged) firmly grounded at y = 0.
 * - Shallow concave 8-foliate scalloped silver charger platter displayed at a ~70-degree gallery
 *   tilt, with chased silver reverse and circular foot-ring (metallic_forged).
 * - Intricate gilded-copper filigree wire cloisonne face (metallic_forged) depicting an imperial
 *   8-petal Baoxianghua lotus medallion and scrolling arabesque vine border filled with layered
 *   peacock-blue, royal sapphire, turquoise-green, and cinnabar-red enamel glazes.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_filigree_enamel_platter';
export const entryId = id;

const VS = 0.005; // 5mm tabletop heirloom cloisonne micro-voxel scale
const SIZE_M = Object.freeze([0.405, 0.435, 0.240]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'artisan_curio',
      'relic',
      'filigree_enamel',
      'cloisonne_platter',
      'treasure',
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
  functionalSlotType: 'cloisonne_display_platter',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_curio',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.22, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
    }),
  ]),
});

const MAT_SOLID = 'timber';
const MAT_GLAZE = 'glaze';
const MAT_METAL = 'brass';
const MAT_SILVER = 'forged_metal';

// 23-shade rosewood easel, gilded copper filigree, burnished silver, peacock/sapphire/turquoise/cinnabar enamels
const PAL = Object.freeze({
  // Carved rosewood display easel
  woodDeep: 0x24110d,
  woodDark: 0x3d1c15,
  woodMid: 0x592b1f,
  woodWarm: 0x783d2c,

  // Gilded copper cloisonne filigree wires & brass easel fittings (metallic_forged)
  goldDeep: 0x785518,
  goldMid: 0xb88628,
  goldBright: 0xe8ba46,
  goldGlint: 0xffe07d,

  // Burnished silver platter body, beaded edge & reverse foot-ring (metallic_forged)
  silverDark: 0x6d7a8a,
  silverMid: 0xa8b6c7,
  silverBright: 0xe3ecf5,

  // Peacock-blue cloisonne enamel
  peacockDeep: 0x0a5e82,
  peacockMid: 0x0e8ab5,
  peacockBright: 0x2ebde6,

  // Royal sapphire / lapis blue enamel
  sapphireDeep: 0x102366,
  sapphireMid: 0x1b3fa3,
  sapphireBright: 0x3262d9,

  // Turquoise-green enamel
  turqDeep: 0x137a6c,
  turqMid: 0x1fa895,
  turqBright: 0x52d6bf,

  // Cinnabar-red & ivory-pearl enamel highlights
  cinnabarDeep: 0x991b1e,
  cinnabarBright: 0xd62d2a,
  enamelIvory: 0xf2e8d5,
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

  const W = 92;
  const H = 92;
  const D = 56;
  const cx = 46;
  const cz = 28;

  const rawG = grid(W, H, D, VS);
  rawG.materialKeys = ['timber'];
  rawG._matIndexByKey = new Map([['timber', 1]]);
  const g = _w7CraftPaint(rawG, 'timber');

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

  const fillBar = (a, b, r, colFn, mat = MAT_SOLID) => {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2.2));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const rInt = Math.ceil(r);
      for (let dy = -rInt; dy <= rInt; dy += 1) {
        for (let dz = -rInt; dz <= rInt; dz += 1) {
          for (let dx = -rInt; dx <= rInt; dx += 1) {
            if (Math.hypot(dx, dy, dz) <= r) {
              const wy = Math.max(0, Math.round(py + dy));
              const col = typeof colFn === 'function' ? colFn(px + dx, wy, pz + dz, t) : colFn;
              put(px + dx, wy, pz + dz, col, mat);
            }
          }
        }
      }
    }
  };

  const woodShade = (x, y, z, boost = 0) => {
    const n = hash3(Math.round(x), Math.round(y), Math.round(z));
    if (boost > 0.5) return PAL.woodWarm;
    if (boost < -0.25) return PAL.woodDeep;
    return n > 0.5 ? PAL.woodMid : PAL.woodDark;
  };

  // =========================================================================
  // 1. CARVED ROSEWOOD & FORGED-BRASS FOLDING DISPLAY EASEL STAND (y = 0..64)
  // =========================================================================
  // Platter plane tilted cleanly back at 20 degrees from vertical (70 deg gallery pitch)
  const tiltRad = (20 * Math.PI) / 180;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const platCy = 46;
  const platCz = cz + 5;

  // Front A-frame rosewood legs (running flush behind platter plane down to y = 0)
  for (const sx of [-1, 1]) {
    const footFront = [cx + sx * 19, 1.5, platCz + 11];
    const crownTop = [cx + sx * 6, 61, platCz - 10];
    fillBar(footFront, crownTop, 2.1, (x, y, z, t) => (
      t < 0.08 || t > 0.90 ? PAL.goldMid : woodShade(x, y, z, 0.2)
    ), MAT_SOLID);

    // Ensure front claw-feet sit flat and solid at y = 0..2 with brass foot caps
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= 2.3) {
          put(footFront[0] + dx, 0, footFront[2] + dz, PAL.goldDeep, MAT_METAL);
          put(footFront[0] + dx, 1, footFront[2] + dz, PAL.goldMid, MAT_METAL);
        }
      }
    }

    // Curved forged-brass lower display hooks catching the bottom rim of the platter
    for (let k = 0; k <= 16; k += 1) {
      const f = k / 16;
      const hx = cx + sx * 16.5;
      const hz = platCz + 9 + f * 9.5;
      const hy = 9.5 - Math.sin(f * Math.PI * 0.75) * 2.5 + Math.pow(f, 2.2) * 6.5;
      for (let dx = -1; dx <= 1; dx += 1) {
        put(hx + dx, hy, hz, f > 0.75 ? PAL.goldGlint : PAL.goldBright, MAT_METAL);
        put(hx + dx, hy - 1, hz, PAL.goldDeep, MAT_METAL);
      }
    }

    // Rear folding rosewood support legs fanning backward to y = 0
    const footRear = [cx + sx * 15, 1.5, platCz - 26];
    const rearHinge = [cx + sx * 6, 58, platCz - 11];
    fillBar(footRear, rearHinge, 1.85, (x, y, z) => woodShade(x, y, z, -0.1), MAT_SOLID);
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) <= 2.2) {
          put(footRear[0] + dx, 0, footRear[2] + dz, PAL.goldDeep, MAT_METAL);
          put(footRear[0] + dx, 1, footRear[2] + dz, PAL.goldMid, MAT_METAL);
        }
      }
    }

    // Brass folding side stay bar locking front & rear legs together at y = 20
    const stayFront = [cx + sx * 15, 20, platCz + 4];
    const stayRear = [cx + sx * 12, 20, platCz - 21];
    fillBar(stayFront, stayRear, 1.0, (x, y, z, t) => (Math.abs(t - 0.5) < 0.08 ? PAL.goldGlint : PAL.goldMid), MAT_METAL);
  }

  // Carved horizontal cross-stretcher rail connecting front easel legs at y = 14 & crown bar at y = 60
  fillBar([cx - 17, 14, platCz + 6], [cx + 17, 14, platCz + 6], 1.8, (x, y, z) => woodShade(x, y, z, 0.25), MAT_SOLID);
  fillBar([cx - 7, 60, platCz - 10], [cx + 7, 60, platCz - 10], 2.0, PAL.goldMid, MAT_METAL);
  // Rear cross-brace bar at y = 16
  fillBar([cx - 13, 16, platCz - 22], [cx + 13, 16, platCz - 22], 1.4, (x, y, z) => woodShade(x, y, z, -0.1), MAT_SOLID);

  // Ornate brass medallion boss centered on front stretcher rail
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= 4) {
        put(cx + dx, 14 + dy, platCz + 7, (dx === 0 && dy === 0) ? PAL.goldGlint : PAL.goldBright, MAT_METAL);
      }
    }
  }

  // =========================================================================
  // 2. SHALLOW CONCAVE 8-FOLIATE CLOISONNE SILVER PLATTER (r = 39 voxels)
  // =========================================================================
  // Local platter coordinates: (u, v) in platter face plane, w along face normal (+w = front enamel face)
  // World mapping:
  //   wx = cx + u
  //   wy = platCy + v * cosT + w * sinT
  //   wz = platCz - v * sinT + w * cosT
  const maxR = 40;

  for (let v = -maxR - 2; v <= maxR + 2; v += 1) {
    for (let u = -maxR - 2; u <= maxR + 2; u += 1) {
      const r = Math.hypot(u, v);
      const theta = Math.atan2(v, u);
      // 8-foliate lotus-scalloped rim profile (八瓣花口大盘)
      const lobe = Math.cos(theta * 8);
      const rimR = 37.8 + lobe * 2.3;
      if (r > rimR) continue;

      // Shallow concave dish curvature: flat central well (r < 20), gently rising cavetto rim (r = 20..rimR)
      const rimCurve = r > 18 ? Math.pow((r - 18) / Math.max(1, rimR - 18), 1.65) * 5.2 : 0;
      const isOuterLip = r >= rimR - 2.3;

      // Sample across thickness w = -2 .. +1 around curved dish surface
      for (let dw = -2; dw <= 1; dw += 1) {
        const w = rimCurve + dw;
        const wx = cx + u;
        const wy = platCy + v * cosT + w * sinT;
        const wz = platCz - v * sinT + w * cosT;

        if (dw <= -1) {
          // Burnished hammered silver platter reverse (银盘背面)
          const isBackRing = r >= 18.5 && r <= 21.5;
          const col = isBackRing ? PAL.silverBright : (r < 18.5 ? PAL.silverMid : PAL.silverDark);
          put(wx, wy, wz, col, MAT_SILVER);
        } else if (isOuterLip) {
          // Chased beaded gilded-silver scalloped gallery rim (花口包金银缘)
          const isBead = Math.round(theta * 24) % 2 === 0 && dw === 1;
          const col = isBead ? PAL.goldGlint : (dw === 1 ? PAL.goldBright : PAL.silverBright);
          put(wx, wy, wz, col, dw === 1 ? MAT_METAL : MAT_SILVER);
        } else if (dw === 0) {
          // Solid silver backing plate directly beneath enamel face
          put(wx, wy, wz, PAL.silverMid, MAT_SILVER);
        } else {
          // Front cloisonne face (dw === 1): Gilded-copper filigree wires + multi-hue enamel glazes!
          let col = PAL.sapphireMid;
          let mat = MAT_GLAZE;

          // Concentric gilded filigree ring dividers at r = 9.5, 22.5, 25.0, 34.8
          const onRingWire = (
            Math.abs(r - 9.5) < 0.75 ||
            Math.abs(r - 22.5) < 0.75 ||
            Math.abs(r - 25.0) < 0.70 ||
            Math.abs(r - 34.8) < 0.75
          );

          if (onRingWire) {
            col = PAL.goldBright;
            mat = MAT_METAL;
          } else if (r < 9.5) {
            // CENTER MEDALLION: Cinnabar lotus heart + 8-ray golden rosette + turquoise pearls
            const ray = Math.abs(Math.sin(theta * 4));
            if (r < 2.8) {
              col = r < 1.5 ? PAL.goldGlint : PAL.cinnabarBright;
              mat = r < 1.5 ? MAT_METAL : MAT_GLAZE;
            } else if (ray < 0.14 || Math.abs(r - 5.6) < 0.65) {
              col = PAL.goldBright;
              mat = MAT_METAL;
            } else if (r < 5.6) {
              col = PAL.cinnabarBright;
            } else {
              col = Math.cos(theta * 8) > 0 ? PAL.turqBright : PAL.peacockBright;
            }
          } else if (r < 22.5) {
            // INNER ZONE: Imperial 8-Petal Baoxianghua (八瓣宝相花)
            // Compute local petal contour for 8 broad lotus petals
            const sector = (((theta + Math.PI / 8) % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8;
            const petalWidth = (Math.PI / 8) * Math.sin(((r - 9.5) / 13.0) * Math.PI);
            const petalDist = Math.abs(sector) / Math.max(0.06, petalWidth);
            const onPetalWire = Math.abs(petalDist - 1.0) < 0.16 || Math.abs(petalDist - 0.52) < 0.14;
            const isAltPetal = Math.floor(((theta + Math.PI * 2 + Math.PI / 8) / (Math.PI / 4))) % 2 === 0;

            if (onPetalWire) {
              col = PAL.goldBright;
              mat = MAT_METAL;
            } else if (petalDist < 0.52) {
              // Inner lotus petal core: alternating cinnabar-red & bright turquoise-green with ivory tip
              if (r > 18.2) col = PAL.enamelIvory;
              else col = isAltPetal ? PAL.cinnabarBright : PAL.turqBright;
            } else if (petalDist < 1.0) {
              // Outer lotus petal halo: luminous peacock-blue & turquoise
              col = isAltPetal ? PAL.peacockBright : PAL.peacockMid;
            } else {
              // Deep royal sapphire enamel ground between petals
              col = r > 16 ? PAL.sapphireDeep : PAL.sapphireMid;
            }
          } else if (r < 25.0) {
            // NARROW RUYI / KEY-FRET BAND between Baoxianghua & outer vine border
            const fret = Math.floor((theta + Math.PI) * 16 / Math.PI) % 2 === 0;
            col = fret ? PAL.turqMid : PAL.cinnabarDeep;
          } else if (r < 34.8) {
            // OUTER CAVETTO: Scrolling Golden Arabesque Vine (卷草纹) & 8 Floral Roundels
            const vineWave = Math.sin(theta * 8 + Math.sin((r - 25) * 0.55) * 1.45);
            const onVineWire = Math.abs(vineWave) < 0.22;
            const roundelAng = (((theta + Math.PI / 8) % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8;
            const roundelD = Math.hypot(roundelAng * 30, r - 30.0);
            const isAltRoundel = Math.floor(((theta + Math.PI * 2 + Math.PI / 8) / (Math.PI / 4))) % 2 === 0;

            if (Math.abs(roundelD - 2.8) < 0.65) {
              col = PAL.goldBright;
              mat = MAT_METAL;
            } else if (roundelD < 2.8) {
              col = roundelD < 1.2 ? PAL.enamelIvory : (isAltRoundel ? PAL.cinnabarBright : PAL.turqBright);
            } else if (onVineWire) {
              col = PAL.goldMid;
              mat = MAT_METAL;
            } else {
              col = vineWave > 0 ? PAL.peacockDeep : PAL.sapphireBright;
            }
          } else {
            // SCALLOPED FOLIO RIM INLAY: Alternating turquoise & peacock-blue lobe panels
            const lobeEdge = Math.abs(Math.sin(theta * 8)) < 0.14;
            if (lobeEdge) {
              col = PAL.goldBright;
              mat = MAT_METAL;
            } else {
              col = lobe > 0 ? PAL.peacockBright : PAL.turqDeep;
            }
          }

          put(wx, wy, wz, col, mat);
        }
      }
    }
  }

  // Raised silver foot-ring protruding cleanly on reverse face of platter (r = 18.5..21.5, dw = -4..-3)
  for (let a = 0; a < 96; a += 1) {
    const ang = (a / 96) * Math.PI * 2;
    for (const rRing of [19.2, 20.4]) {
      const u = Math.cos(ang) * rRing;
      const v = Math.sin(ang) * rRing;
      const w = -3.2;
      const wx = cx + u;
      const wy = platCy + v * cosT + w * sinT;
      const wz = platCz - v * sinT + w * cosT;
      put(wx, wy, wz, PAL.silverBright, MAT_SILVER);
    }
  }

  // Carve decorative openwork trefoil cutout in center of front rosewood stretcher via g.clear()
  for (const sx of [-1, 1]) {
    clearAt(cx + sx * 9, 14, platCz + 6);
    clearAt(cx + sx * 10, 14, platCz + 6);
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

function _w7CraftPaint(g, defaultPreset = 'glaze') {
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
