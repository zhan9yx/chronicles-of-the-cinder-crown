/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_steppe_horsehead_fiddle.js
 * Phase 3 Wave P3A26 (Part B Portable Musical Instrument - AtomicSpec v1 item):
 * `c11_col_steppe_horsehead_fiddle` (草原马头琴 / Steppe Horsehead Fiddle - Morin Khuur).
 *
 * High-detail Skill 06 & 13 craft (0.007m voxel scale, <= 0.008m portable instrument standard):
 * - Trapezoidal red-pine resonator soundbox with taut parchment soundboard, steppe border trim,
 *   and twin hollowed crescent-moon soundholes (`g.clear`) into a dark resonance chamber.
 * - Slender ebony neck & fingerboard with lateral tuning pegs and twin taut horsehair strings.
 * - Proud 3D sculpted chestnut steppe horsehead finial with perked ears, flowing mane, and bridle.
 * - Arched wooden horsehair bow leaning naturally beside the soundbox, resting cleanly at y = 0.
 * - Zero heavy pedestal or stand; groundOffsetY = 0, bufMinY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_steppe_horsehead_fiddle';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.007; // <= 0.008m portable string instrument detail scale
const DIM_X = 56;
const DIM_Y = 152;
const DIM_Z = 28;
const CX = 24;
const CZ = 13;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.294, 1.022, 0.126]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'horsehead_fiddle',
      'string',
      'collectible',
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

const PAL = Object.freeze({
  pineDeep: 0x6b2f1a,
  pineMid: 0x994826,
  pineWarm: 0xba6234,
  walnutDark: 0x3b1c12,
  parchmentLight: 0xebd9b7,
  parchmentWarm: 0xd6bc8f,
  chamberDark: 0x1f120d,
  ebonyDeep: 0x1c181a,
  ebonySheen: 0x362f33,
  horseChestnut: 0x7d321c,
  horseHighlight: 0xa64a2b,
  maneDark: 0x261914,
  hairWhite: 0xf5f2e8,
  hairCream: 0xdcd6c4,
  brassDeep: 0x8a6322,
  brassMid: 0xc49539,
  brassBright: 0xe6bd5c,
  turquoiseInlay: 0x2cb5ad,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'matte') {
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(DIM_X - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(DIM_Y - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(DIM_Z - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function buildTrapezoidalResonatorBox(g) {
  // Trapezoidal red-pine soundbox (y = 0..48, z = 8..18), resting cleanly flat at y = 0 (bufMinY === 0)
  for (let y = 0; y <= 48; y++) {
    const t = y / 48; // 0 at wide bottom -> 1 at narrower upper shoulder
    const halfW = Math.round(16 - t * 4.5); // 16 -> 11.5

    for (let z = 8; z <= 18; z++) {
      for (let dx = -halfW; dx <= halfW; dx++) {
        const x = CX + dx;
        const isBottomOrTop = y <= 2 || y >= 46;
        const isSideWall = Math.abs(dx) >= halfW - 2;
        const isFrontBoard = z >= 17;
        const isBackBoard = z <= 9;

        // Leave hollow interior resonance chamber clear
        if (!isBottomOrTop && !isSideWall && !isFrontBoard && !isBackBoard) {
          continue;
        }

        if (isFrontBoard && !isBottomOrTop && !isSideWall) {
          // Steppe decorative geometric border trim right inside the red-pine frame
          const isInnerBorder = y === 3 || y === 45 || Math.abs(dx) === halfW - 3;
          if (isInnerBorder && z === 18) {
            const isBrassKnot = (dx + y) % 3 === 0;
            setSafe(g, x, y, z, isBrassKnot ? PAL.brassBright : PAL.walnutDark, isBrassKnot ? 'forged_metal' : 'matte');
          } else {
            // Taut parchment / aged spruce soundboard with subtle grain
            const col = (x + y * 2) % 4 === 0 ? PAL.parchmentWarm : PAL.parchmentLight;
            setSafe(g, x, y, z, col, 'matte');
          }
        } else if (isBackBoard && !isBottomOrTop && !isSideWall) {
          // Dark interior lining on z = 9 so soundholes reveal deep hollow shadow
          const col = z === 9 ? PAL.chamberDark : ((x + y) % 3 === 0 ? PAL.pineDeep : PAL.pineMid);
          setSafe(g, x, y, z, col, 'matte');
        } else {
          // Red-pine trapezoidal outer frame & corner bindings
          const isCornerPlate = (y <= 3 || y >= 45) && Math.abs(dx) >= halfW - 2 && (z === 18 || z === 8);
          if (isCornerPlate) {
            setSafe(g, x, y, z, PAL.brassMid, 'forged_metal');
          } else {
            const grain = (y * 3 + Math.abs(dx) + z) % 4;
            const col = grain === 0 ? PAL.pineWarm : (grain === 3 ? PAL.pineDeep : PAL.pineMid);
            setSafe(g, x, y, z, col, 'matte');
          }
        }
      }
    }
  }

  // Carve twin symmetrical crescent-moon soundholes cleanly through the front soundboard (`g.clear`)
  for (const side of [-1, 1]) {
    const hcx = CX + side * 7.2;
    const hcy = 31.0;
    for (let y = 24; y <= 38; y++) {
      for (let x = Math.floor(hcx - 5); x <= Math.ceil(hcx + 5); x++) {
        // Crescent shape: inside outer circle (r = 5.0), outside shifted inner circle (r = 4.2)
        const dOuter = Math.hypot((x - hcx) * 1.1, (y - hcy) * 0.85);
        const dInner = Math.hypot((x - (hcx - side * 2.2)) * 1.1, (y - hcy) * 0.85);
        if (dOuter <= 4.7 && dInner >= 3.6) {
          g.clear(x, y, 18);
          g.clear(x, y, 17);
        }
      }
    }
    // Delicate inlaid brass crescent-horn tips framing each soundhole
    setSafe(g, Math.round(hcx - side * 1.5), 37, 18, PAL.brassBright, 'forged_metal');
    setSafe(g, Math.round(hcx - side * 1.5), 25, 18, PAL.brassBright, 'forged_metal');
  }

  // Brass endpin & triangular ebony tailpiece at lower soundboard (y = 0..10)
  boxSafe(g, CX - 1, 0, 12, CX + 1, 2, 15, PAL.brassBright, 'forged_metal');
  for (let y = 3; y <= 10; y++) {
    const hw = Math.round(1.5 + ((y - 3) / 7) * 2.2);
    boxSafe(g, CX - hw, y, 19, CX + hw, y, 20, PAL.ebonyDeep, 'matte');
    if (y === 9) {
      setSafe(g, CX, y, 20, PAL.brassBright, 'forged_metal');
    }
  }

  // Carved light-maple bridge supporting the twin strings (y = 15..17, z = 19..21)
  boxSafe(g, CX - 4, 15, 19, CX + 4, 17, 21, PAL.parchmentWarm, 'matte');
  boxSafe(g, CX - 4, 17, 21, CX + 4, 17, 21, PAL.brassBright, 'forged_metal');
  g.clear(CX, 15, 20);
  g.clear(CX, 15, 21);
}

function buildEbonyNeckPegboxAndStrings(g) {
  // Slender ebony fingerboard & red-pine backed neck rising from soundbox (y = 48..124)
  for (let y = 48; y <= 124; y++) {
    const isNut = y === 114;
    for (let z = 12; z <= 16; z++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && z === 12) continue;
        if (isNut && z === 16) {
          setSafe(g, CX + dx, y, z, PAL.hairWhite, 'matte');
        } else if (z >= 15) {
          // Polished ebony fingerboard front with turquoise & brass fret markers
          const isMarker = (y === 64 || y === 80 || y === 96) && dx === 0 && z === 16;
          if (isMarker) {
            setSafe(g, CX + dx, y, z, PAL.turquoiseInlay, 'matte');
          } else {
            const col = dx === 0 ? PAL.ebonySheen : PAL.ebonyDeep;
            setSafe(g, CX + dx, y, z, col, 'matte');
          }
        } else {
          const col = z === 12 ? PAL.pineDeep : PAL.pineMid;
          setSafe(g, CX + dx, y, z, col, 'matte');
        }
      }
    }
  }

  // Carved open pegbox cheeks (y = 115..125)
  boxSafe(g, CX - 3, 115, 12, CX - 2, 125, 17, PAL.pineDeep, 'matte');
  boxSafe(g, CX + 2, 115, 12, CX + 3, 125, 17, PAL.pineDeep, 'matte');
  // Open central pegbox slot
  for (let y = 116; y <= 124; y++) {
    g.clear(CX, y, 16);
    g.clear(CX, y, 15);
  }

  // Two large sculpted lateral steppe tuning pegs (left at y = 118, right at y = 122)
  // Left tuning peg
  boxSafe(g, CX - 9, 117, 14, CX + 2, 118, 15, PAL.ebonyDeep, 'matte');
  boxSafe(g, CX - 10, 115, 13, CX - 8, 120, 16, PAL.pineWarm, 'matte');
  boxSafe(g, CX - 10, 117, 14, CX - 10, 118, 15, PAL.brassBright, 'forged_metal');
  // Right tuning peg
  boxSafe(g, CX - 2, 121, 14, CX + 9, 122, 15, PAL.ebonyDeep, 'matte');
  boxSafe(g, CX + 8, 119, 13, CX + 10, 124, 16, PAL.pineWarm, 'matte');
  boxSafe(g, CX + 10, 121, 14, CX + 10, 122, 15, PAL.brassBright, 'forged_metal');

  // Twin taut horsehair strings running from tailpiece over bridge up to pegbox nut
  // Each string is 2 voxels wide in Z (z = 17..18 along neck, rising to z = 21 at bridge) for LOD1 safety
  const stringXs = [CX - 2, CX + 1];
  for (const sx of stringXs) {
    for (let y = 9; y <= 115; y++) {
      let sz;
      if (y <= 17) {
        sz = 20 + ((y - 9) / 8) * 1.5;
      } else if (y <= 48) {
        sz = 21.5 - ((y - 17) / 31) * 3.5;
      } else {
        sz = 17.5;
      }
      const iz = Math.round(sz);
      const col = y % 3 === 0 ? PAL.hairCream : PAL.hairWhite;
      setSafe(g, sx, y, iz, col, 'matte');
      setSafe(g, sx, y, iz - 1, PAL.hairCream, 'matte');
    }
  }
}

function buildSculptedHorseheadFinial(g) {
  // Proud 3D carved steppe horsehead finial facing +Z atop the pegbox (y = 125..145)
  // 1. Arched muscular horse neck (y = 125..137, z = 11..16)
  for (let y = 125; y <= 137; y++) {
    const t = (y - 125) / 12;
    const zShift = Math.sin(t * Math.PI) * 1.2;
    const halfX = Math.round(2.8 - t * 0.4);
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === 2) continue;
        const col = dz > 0 ? PAL.horseHighlight : PAL.horseChestnut;
        setSafe(g, CX + dx, y, 14 + zShift + dz, col, 'matte');
      }
    }
    // Flowing sculpted dark mane crest cascading down the back of the neck (-Z)
    const maneWave = Math.round(Math.sin(y * 0.7) * 0.8);
    boxSafe(g, CX - 1, y, 9 + maneWave, CX + 1, y, 11, y % 2 === 0 ? PAL.maneDark : PAL.ebonySheen, 'matte');
  }

  // 2. Sculpted horse cranium & cheek jowls (y = 135..142, z = 12..19)
  for (let y = 135; y <= 142; y++) {
    for (let z = 12; z <= 19; z++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && (z === 12 || z === 19 || y === 142)) continue;
        const col = y >= 140 || z >= 18 ? PAL.horseHighlight : PAL.horseChestnut;
        setSafe(g, CX + dx, y, z, col, 'matte');
      }
    }
  }

  // 3. Noble elongated downward-angled horse muzzle & flaring nostrils (z = 19..25, y = 130..139)
  for (let s = 0; s <= 7; s++) {
    const t = s / 7;
    const mz = 18 + s;
    const myTop = Math.round(139 - t * 4.5);
    const myBot = Math.round(134 - t * 4.2);
    const halfX = t > 0.7 ? 1 : 2;
    for (let y = myBot; y <= myTop; y++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        const isNostril = s === 6 && y === myBot + 1 && Math.abs(dx) === halfX;
        const isBridle = s === 4 && (y === myTop || y === myBot || Math.abs(dx) === halfX);
        if (isBridle) {
          setSafe(g, CX + dx, y, mz, PAL.brassBright, 'forged_metal');
        } else if (isNostril) {
          setSafe(g, CX + dx, y, mz, PAL.ebonyDeep, 'matte');
        } else {
          const col = y === myTop ? PAL.horseHighlight : PAL.horseChestnut;
          setSafe(g, CX + dx, y, mz, col, 'matte');
        }
      }
    }
  }

  // 4. Perked pointed horse ears (y = 142..145, z = 13..15)
  boxSafe(g, CX - 3, 142, 13, CX - 2, 144, 15, PAL.horseChestnut, 'matte');
  setSafe(g, CX - 2, 145, 14, PAL.horseHighlight, 'matte');
  boxSafe(g, CX + 2, 142, 13, CX + 3, 144, 15, PAL.horseChestnut, 'matte');
  setSafe(g, CX + 2, 145, 14, PAL.horseHighlight, 'matte');

  // Forelock mane tuft between the ears
  boxSafe(g, CX - 1, 141, 16, CX + 1, 143, 18, PAL.maneDark, 'matte');

  // Gleaming golden-rimmed dark eyes on both flanks of the horsehead
  setSafe(g, CX - 3, 138, 17, PAL.ebonyDeep, 'matte');
  setSafe(g, CX - 3, 139, 17, PAL.brassBright, 'forged_metal');
  setSafe(g, CX + 3, 138, 17, PAL.ebonyDeep, 'matte');
  setSafe(g, CX + 3, 139, 17, PAL.brassBright, 'forged_metal');
}

function buildLeaningHorsehairBow(g) {
  // Traditional arched wooden Morin Khuur bow leaning naturally against the right (+X) side
  // Bottom frog rests cleanly at y = 0 (bufMinY === 0); bow leans gently inward to kiss upper shoulder
  const bowTopY = 104;
  const baseX = CX + 22;
  const topX = CX + 13;
  const bowZ = 14;

  // 1. Arched wooden bow stick (curves outward toward +X in the middle, >= 2x2 thick for LOD1)
  for (let y = 0; y <= bowTopY; y++) {
    const t = y / bowTopY;
    const lineX = baseX + (topX - baseX) * t;
    const archOut = Math.sin(t * Math.PI) * 5.2;
    const sx = Math.round(lineX + archOut);
    const isFrog = y >= 2 && y <= 14;
    const isTip = y >= bowTopY - 3;

    const col = isTip
      ? PAL.brassBright
      : (isFrog ? PAL.ebonyDeep : (y % 4 === 0 ? PAL.pineWarm : PAL.pineDeep));
    const mat = isTip ? 'forged_metal' : 'matte';

    boxSafe(g, sx, y, bowZ - 1, sx + 1, y, bowZ, col, mat);

    // Sculpted bow frog & brass ferrule block near bottom handle (y = 3..13)
    if (y >= 3 && y <= 13) {
      const frogCol = (y === 3 || y === 13) ? PAL.brassBright : PAL.ebonySheen;
      const frogMat = (y === 3 || y === 13) ? 'forged_metal' : 'matte';
      boxSafe(g, sx - 2, y, bowZ - 1, sx - 1, y, bowZ, frogCol, frogMat);
    }
  }

  // 2. Taut ivory-white horsehair bow ribbon stretched cleanly from frog (y = 4) to tip (y = 102)
  const hairBotX = baseX - 2;
  const hairTopX = topX;
  for (let y = 4; y <= bowTopY - 2; y++) {
    const t = (y - 4) / (bowTopY - 6);
    const hx = Math.round(hairBotX + (hairTopX - hairBotX) * t);
    const col = y % 3 === 0 ? PAL.hairCream : PAL.hairWhite;
    // 2x2 ribbon cross-section ensures continuous bow hair at LOD1
    boxSafe(g, hx, y, bowZ - 1, hx + 1, y, bowZ, col, 'matte');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildTrapezoidalResonatorBox(g);
  buildEbonyNeckPegboxAndStrings(g);
  buildSculptedHorseheadFinial(g);
  buildLeaningHorsehairBow(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '草原马头琴',
  nameZh: '草原马头琴',
  nameEn: 'Steppe Horsehead Fiddle',
  category: 'instrument',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
