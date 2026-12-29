/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_six_chord_classical_guitar.js
 * Phase 4 Wave P4A24 - c8_art_six_chord_classical_guitar (六弦古典琴).
 *
 * Portable full-size 4/4 Spanish classical guitar sculpted at 1/100m lattice
 * (width 0.38m, length 1.00m, depth 0.14m, resting directly on its lower rosewood bout
 * and brass end-pin at y = 0 with no separate display stand or pedestal):
 * - Classic figure-8 acoustic soundbox pairing a bookmatched Sitka-spruce soundboard
 *   with Indian rosewood back and ribs, cream-ivory purfling binding, recessed acoustic
 *   soundhole revealing an internal luthier label, and concentric Spanish mosaic rosette.
 * - Rosewood tie-block bridge with carved bone saddle transmitting six individually
 *   separated strings (three bronze-wound bass strings and three pale gut treble strings).
 * - Spanish cedar neck with sculpted heel, dark ebony fretboard inlaid with 14 nickel-silver
 *   frets (metal), carved bone nut, and a slotted rosewood classical headstock
 *   fitted with six brass geared tuners and mother-of-pearl buttons.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_six_chord_classical_guitar';

const VS = 1 / 100;
const W = 44;
const H = 102;
const D = 22;
const CX = 22;
const CZ = 10;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['instrument', 'guitar', 'music', 'artisan_craft', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 1.00, 0.14]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 1.00, 0.14]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'artisan_classical_guitar',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  spruceLight: 0xe8cb8e,
  spruceWarm: 0xd6b06b,
  cedarMid: 0xa66135,
  cedarDark: 0x7d4522,
  rosewoodDeep: 0x3b1a14,
  rosewoodDark: 0x59261d,
  rosewoodMid: 0x7d3929,
  ebonyWood: 0x211d1c,
  ivoryBinding: 0xf0e8d5,
  boneSaddle: 0xf7f3e6,
  pearlButton: 0xe6ebe8,
  fretSilver: 0xc2ccd6,
  brassMid: 0xc99a38,
  stringBronze: 0xb8763e,
  stringNylon: 0xf2ecd8,
  rosetteCrimson: 0xa82828,
  rosetteTeal: 0x23756d,
  cavityDark: 0x170e0a,
  labelCream: 0xd9cba8,
});

/**
 * Returns the classical guitar figure-8 half-width (in voxels at 1/100m) for y in [0..48].
 */
function bodyHalfWidth(y) {
  if (y < 0 || y > 48) return 0;
  const lower = 18.8 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 14.5) / 15.2, 2)));
  const upper = 15.0 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 37.5) / 11.0, 2)));
  const waist = 11.8 + 0.095 * Math.pow(y - 28.0, 2);
  let hw = Math.max(lower, upper);
  if (y >= 21 && y <= 34) {
    const blend = Math.exp(-Math.pow((y - 28.0) / 4.6, 2));
    hw = hw * (1 - blend) + Math.min(hw, waist) * blend;
  }
  return Math.max(0, hw);
}

function sculptFigure8Soundbox(g) {
  const holeY = 34.5;
  const holeR = 5.2;

  for (let y = 0; y <= 48; y++) {
    const hw = bodyHalfWidth(y);
    if (hw < 1.8) continue;
    const x0 = Math.ceil(CX - hw);
    const x1 = Math.floor(CX + hw);

    for (let x = x0; x <= x1; x++) {
      const dx = Math.abs(x - CX);
      const isEdge = dx >= hw - 1.25 || y <= 1 || y >= 47;
      const holeDist = Math.hypot(x - CX, y - holeY);

      for (let dz = -5; dz <= 5; dz++) {
        const z = CZ + dz;
        const isFront = dz === 5;
        const isBack = dz === -5;

        // Recessed acoustic soundhole cavity (dz = 1..5)
        if (holeDist <= holeR && dz >= 1) {
          if (dz === 1) {
            const isLabel = Math.abs(x - CX) <= 2.8 && Math.abs(y - holeY) <= 2.0;
            g.set(x, y, z, isLabel ? PAL.labelCream : PAL.cavityDark, isLabel ? 'plaster' : 'timber');
          }
          continue;
        }

        if (isFront) {
          if (isEdge) {
            g.set(x, y, z, PAL.ivoryBinding, 'plaster');
          } else if (holeDist > holeR && holeDist <= holeR + 2.9) {
            const ring = holeDist - holeR;
            const ang = Math.atan2(y - holeY, x - CX);
            const tile = Math.floor((ang + Math.PI) * 8) % 4;
            let col = PAL.ivoryBinding;
            let mat = 'plaster';
            if (ring > 0.75 && ring < 2.2) {
              col = tile === 0 ? PAL.rosetteCrimson : (tile === 1 ? PAL.rosetteTeal : (tile === 2 ? PAL.brassMid : PAL.ivoryBinding));
              mat = tile === 2 ? 'brass' : (tile === 3 ? 'plaster' : 'glaze');
            }
            g.set(x, y, z, col, mat);
          } else {
            const isGrain = (x % 3 === 0);
            g.set(x, y, z, isGrain ? PAL.spruceWarm : PAL.spruceLight, 'timber');
          }
        } else if (isBack) {
          if (isEdge) {
            g.set(x, y, z, PAL.ivoryBinding, 'plaster');
          } else if (dx <= 0.6) {
            g.set(x, y, z, PAL.ivoryBinding, 'plaster');
          } else {
            const col = (x % 3 === 0) ? PAL.rosewoodDark : PAL.rosewoodMid;
            g.set(x, y, z, col, 'timber');
          }
        } else if (isEdge) {
          const col = (dz === -4 || dz === 4) ? PAL.rosewoodDeep : PAL.rosewoodDark;
          g.set(x, y, z, col, 'timber');
        } else if (holeDist <= holeR + 1.5 && dz === 0) {
          g.set(x, y, z, PAL.cavityDark, 'timber');
        } else if (dz <= 0) {
          g.set(x, y, z, PAL.rosewoodDeep, 'timber');
        } else {
          g.set(x, y, z, PAL.cedarDark, 'timber');
        }
      }
    }
  }

  // Brass strap end-pin button at bottom center (y = 0, z = CZ)
  g.set(CX, 0, CZ, PAL.brassMid, 'brass');
  g.set(CX, 0, CZ + 1, PAL.brassMid, 'brass');
}

function sculptBridgeAndSaddle(g) {
  // Classic Spanish rosewood tie-block bridge on front face (y = 14..19, x = 14..30)
  const zFront = CZ + 6;
  for (let y = 14; y <= 19; y++) {
    for (let x = 14; x <= 30; x++) {
      const isWing = x <= 16 || x >= 28;
      if (isWing && (y === 14 || y === 19)) continue;
      const isTieBlock = !isWing && y >= 15 && y <= 18;
      const isSaddle = !isWing && y === 18;

      if (isSaddle) {
        g.set(x, y, zFront, PAL.boneSaddle, 'plaster');
        g.set(x, y, zFront + 1, PAL.boneSaddle, 'plaster');
      } else if (isTieBlock && y === 15) {
        g.set(x, y, zFront, (x % 2 === 0) ? PAL.ivoryBinding : PAL.rosewoodDeep, (x % 2 === 0) ? 'plaster' : 'timber');
      } else {
        g.set(x, y, zFront, isWing ? PAL.rosewoodDark : PAL.rosewoodDeep, 'timber');
      }
    }
  }
}

function sculptNeckFretboardAndHeadstock(g) {
  // 1. Sculpted Spanish cedar neck heel (y = 44..52)
  for (let y = 44; y <= 52; y++) {
    const t = (y - 44) / 8;
    const zBack = Math.round(CZ - 4 + t * 4);
    for (let x = 19; x <= 25; x++) {
      for (let z = zBack; z <= CZ + 4; z++) {
        g.set(x, y, z, z === zBack ? PAL.cedarDark : PAL.cedarMid, 'timber');
      }
    }
  }

  // 2. Spanish cedar neck (y = 49..84) + dark ebony fretboard (y = 40..84)
  const fretYs = [42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 76, 80, 83];
  const fretSet = new Set(fretYs);

  for (let y = 40; y <= 84; y++) {
    // Ebony fretboard (7 voxels wide: x = 19..25)
    for (let x = 19; x <= 25; x++) {
      if (y === 84) {
        g.set(x, y, CZ + 6, PAL.boneSaddle, 'plaster');
        g.set(x, y, CZ + 5, PAL.boneSaddle, 'plaster');
      } else if (fretSet.has(y)) {
        g.set(x, y, CZ + 6, PAL.fretSilver, 'metal');
        g.set(x, y, CZ + 5, PAL.ebonyWood, 'timber');
      } else {
        const isDot = (y === 55 || y === 61 || y === 67 || y === 74) && x === CX;
        g.set(x, y, CZ + 6, isDot ? PAL.ivoryBinding : PAL.ebonyWood, isDot ? 'plaster' : 'timber');
        g.set(x, y, CZ + 5, PAL.ebonyWood, 'timber');
      }
    }

    if (y >= 49) {
      for (let x = 19; x <= 25; x++) {
        const isSide = x === 19 || x === 25;
        const zStart = isSide ? CZ + 2 : CZ + 1;
        for (let z = zStart; z <= CZ + 4; z++) {
          g.set(x, y, z, z === zStart ? PAL.cedarDark : PAL.cedarMid, 'timber');
        }
      }
    }
  }

  // 3. Angled slotted rosewood classical headstock (y = 85..99)
  for (let y = 85; y <= 99; y++) {
    const t = (y - 85) / 14;
    const zShift = Math.round(-t * 3.8);
    const zBase = CZ + 4 + zShift;
    const x0 = y >= 98 ? 19 : 18;
    const x1 = y >= 98 ? 25 : 26;

    for (let x = x0; x <= x1; x++) {
      if (y === 99 && (x === 20 || x === 24)) continue;
      // Twin classic slotted openings for string rollers (y = 88..96, x = 20 and x = 24)
      const inSlot = y >= 88 && y <= 96 && (x === 20 || x === 24);
      if (inSlot) continue;

      for (let dz = -1; dz <= 1; dz++) {
        const z = zBase + dz;
        const isVeneer = dz === 1;
        const isTrim = y === 98 && isVeneer && (x >= 21 && x <= 23);
        const col = isTrim ? PAL.ivoryBinding : (isVeneer ? PAL.rosewoodDark : PAL.cedarMid);
        g.set(x, y, z, col, isTrim ? 'plaster' : 'timber');
      }
    }

    // Brass geared tuner baseplates along both outer headstock cheeks (y = 88..96)
    if (y >= 88 && y <= 96) {
      g.set(17, y, zBase, PAL.brassMid, 'brass');
      g.set(27, y, zBase, PAL.brassMid, 'brass');
    }
  }

  // 4. Six brass roller barrels & mother-of-pearl tuning buttons (3 left, 3 right)
  const tunerYs = [89, 92, 95];
  for (const ty of tunerYs) {
    const t = (ty - 85) / 14;
    const zBase = CZ + 4 + Math.round(-t * 3.8);
    for (let x = 18; x <= 26; x++) {
      g.set(x, ty, zBase, PAL.brassMid, 'brass');
    }
    // Left & right protruding brass tuner stems + mother-of-pearl buttons
    g.set(16, ty, zBase, PAL.brassMid, 'brass');
    g.set(15, ty, zBase, PAL.pearlButton, 'glaze');
    g.set(15, ty, zBase - 1, PAL.pearlButton, 'glaze');

    g.set(28, ty, zBase, PAL.brassMid, 'brass');
    g.set(29, ty, zBase, PAL.pearlButton, 'glaze');
    g.set(29, ty, zBase - 1, PAL.pearlButton, 'glaze');
  }
}

function sculptSixClassicalStrings(g) {
  // 6 individual string tracks across x = 19, 20, 21 (bronze bass) and 23, 24, 25 (nylon treble)
  const stringXs = [19, 20, 21, 23, 24, 25];
  const rollerTargetY = [89, 92, 95, 95, 92, 89];
  const zStr = CZ + 7;

  for (let i = 0; i < 6; i++) {
    const sx = stringXs[i];
    const isBass = i < 3;
    const col = isBass ? PAL.stringBronze : PAL.stringNylon;
    const mat = isBass ? 'brass' : 'silk';

    for (let y = 18; y <= 84; y++) {
      g.set(sx, y, zStr, col, mat);
    }

    // String tie-off anchor into bridge tie-block
    g.set(sx, 16, CZ + 6, col, mat);
    g.set(sx, 17, CZ + 6, col, mat);

    // String continuing past bone nut back to its slotted headstock roller barrel
    const ty = rollerTargetY[i];
    for (let y = 85; y <= ty; y++) {
      const frac = (y - 84) / Math.max(1, ty - 84);
      const tHead = (ty - 85) / 14;
      const zRoller = CZ + 4 + Math.round(-tHead * 3.8);
      const zPos = Math.round(zStr + (zRoller - zStr) * frac);
      g.set(sx, y, zPos, col, mat);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = _w7CraftPaint(grid(W, H, D, VS));
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  sculptFigure8Soundbox(g);
  sculptBridgeAndSaddle(g);
  sculptNeckFretboardAndHeadstock(g);
  sculptSixClassicalStrings(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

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
  g.set = (x, y, z, colorHex, matKey = 'timber') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 'timber') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 'timber') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}

export const entryId = 'c8_art_six_chord_classical_guitar';
