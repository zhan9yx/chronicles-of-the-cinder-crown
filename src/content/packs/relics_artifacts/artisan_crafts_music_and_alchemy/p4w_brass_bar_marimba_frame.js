/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_brass_bar_marimba_frame.js
 * Pack: pack_c8_artisan_crafts_music_and_alchemy
 * Brass-Bar Concert Marimba Frame (铜片马林巴琴架):
 * - Portable waist-height concert marimba frame at VS = 1/64 m/voxel (~1.11 m wide x 0.84 m tall
 *   x 0.56 m bass depth, zero extra pedestal/carpet, single 6-connected solid structure resting
 *   cleanly on its 4 brass-shod hardwood feet at gy = 0).
 * - Sculpted trapezoidal walnut trestle frame with lower cross-stretcher, diagonal braces, and
 *   forged-brass joinery brackets (metallic_forged); 12 graduated burnished-brass & rosewood-trimmed
 *   diatonic tone bars plus 7 elevated chromatic accidental bars on felt-padded rails; 12 graduated
 *   polished brass resonator tubes with tuning plugs tied by a brass strap rail; and a pair of
 *   birch-shafted cobalt-blue and crimson yarn-wrapped marimba mallets resting across the keyboard.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_brass_bar_marimba_frame';

const VS = 1 / 64;
const DIM_X = 80;
const DIM_Y = 58;
const DIM_Z = 44;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['instrument', 'marimba', 'percussion', 'music', 'artisan', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.0938, 0.8438, 0.5312]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.0938, 0.8438, 0.5312]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '铜片马林巴琴架',
  category: 'instrument_portable',
  subCategory: 'concert_marimba',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_WALNUT = paint('timber', 0x4f301c);
const P_PADAUK = paint('timber', 0x8f3322);
const P_BIRCH = paint('timber', 0xdcc291);
const P_BRASS = paint('metal', 0xd9aa3e);

const PAL = Object.freeze({
  // Walnut concert frame
  walnutDark: 0x361f12,
  walnutMid: P_WALNUT(4, 10, 4),
  walnutLight: 0x6b442a,

  // Padauk / rosewood tone-bar trim & accidental bars
  padaukDark: 0x692014,
  padaukMid: P_PADAUK(4, 10, 4),
  padaukBright: 0xb04833,

  // Burnished brass tone bars, resonator tubes & corner brackets (metallic_forged)
  brassDark: 0x996f1e,
  brassMid: P_BRASS(2, 6, 2),
  brassBright: 0xebc052,
  brassHighlight: 0xf7db86,
  copperPlug: 0xb86832,

  // Dark felt rail pads, suspension cord & forged iron bolts
  feltCord: 0x26232b,
  ironBolt: 0x4b5360,

  // Birch mallet shafts
  birchLight: P_BIRCH(4, 10, 4),
  birchShaded: 0xbfa270,

  // Cobalt-blue & crimson-red yarn mallet heads
  yarnBlueDark: 0x1d4ed8,
  yarnBlueMid: 0x2563eb,
  yarnBlueLight: 0x60a5fa,
  yarnRedDark: 0x991b1b,
  yarnRedMid: 0xdc2626,
  yarnRedLight: 0xf87171,
});

const MAT_MATTE = 'timber';
const MAT_METAL = 'brass';
const MAT_IRON = 'iron';
const MAT_FABRIC = 'fabric';

/**
 * 1. Carved trapezoidal walnut concert frame resting cleanly on 4 brass-shod feet at y = 0.
 */
function buildMarimbaFrame(g) {
  // Left (bass) trestle feet & cross-skid (x = 5..10, z = 5..38)
  g.box(5, 0, 5, 10, 1, 10, PAL.brassDark, MAT_METAL);
  g.box(5, 0, 33, 10, 1, 38, PAL.brassDark, MAT_METAL);
  g.box(6, 2, 6, 9, 4, 37, PAL.walnutDark, MAT_MATTE);
  g.box(6, 3, 7, 9, 4, 36, PAL.walnutMid, MAT_MATTE);

  // Right (treble) trestle feet & cross-skid (x = 69..74, z = 10..33)
  g.box(69, 0, 10, 74, 1, 15, PAL.brassDark, MAT_METAL);
  g.box(69, 0, 28, 74, 1, 33, PAL.brassDark, MAT_METAL);
  g.box(70, 2, 11, 73, 4, 32, PAL.walnutDark, MAT_MATTE);
  g.box(70, 3, 12, 73, 4, 31, PAL.walnutMid, MAT_MATTE);

  // 4 vertical walnut leg posts rising to y = 46
  const posts = [
    [6, 9, 7, 10],   // Bass front
    [6, 9, 33, 36],  // Bass rear
    [70, 73, 12, 15], // Treble front
    [70, 73, 28, 31], // Treble rear
  ];
  for (const [x0, x1, z0, z1] of posts) {
    for (let y = 5; y <= 46; y++) {
      const col = (y % 6 === 0) ? PAL.walnutDark : ((y % 3 === 0) ? PAL.walnutLight : PAL.walnutMid);
      g.box(x0, y, z0, x1, y, z1, col, MAT_MATTE);
    }
    // Forged-brass corner joinery collars at y = 10..11 and y = 42..43
    g.box(x0, 10, z0, x1, 11, z1, PAL.brassMid, MAT_METAL);
    g.box(x0, 42, z0, x1, 43, z1, PAL.brassBright, MAT_METAL);
  }

  // Side end-panels linking front & rear posts on bass and treble ends
  g.box(7, 42, 10, 8, 46, 33, PAL.walnutMid, MAT_MATTE);
  g.box(71, 42, 15, 72, 46, 28, PAL.walnutMid, MAT_MATTE);
  // Decorative inlaid brass end-emblems on outer frame cheeks
  g.box(6, 43, 19, 6, 45, 24, PAL.brassBright, MAT_METAL);
  g.box(73, 43, 19, 73, 45, 24, PAL.brassBright, MAT_METAL);

  // Lower horizontal hardwood stretcher beam (y = 9..12, z = 20..23) + central diagonal X-braces
  g.box(9, 9, 20, 70, 12, 23, PAL.walnutDark, MAT_MATTE);
  g.box(9, 10, 21, 70, 11, 22, PAL.walnutLight, MAT_MATTE);
  // Side cross-bars tying front & rear legs into the central stretcher
  g.box(7, 9, 10, 8, 12, 33, PAL.walnutMid, MAT_MATTE);
  g.box(71, 9, 15, 72, 12, 28, PAL.walnutMid, MAT_MATTE);

  // Diagonal hardwood tension brace rising from bass stretcher to treble resonator tie-rail
  strand(g, [[10, 12, 21], [69, 36, 21]], PAL.walnutMid, 1, MAT_MATTE);
  strand(g, [[10, 12, 22], [69, 36, 22]], PAL.walnutDark, 1, MAT_MATTE);

  // Trapezoidal front & rear hardwood keyboard rails (y = 43..46) with dark felt cushion strip (y = 46)
  for (let x = 7; x <= 72; x++) {
    const u = (x - 7) / 65; // 0 at bass end, 1 at treble end
    const zFront = Math.round(9 + u * 5.0);
    const zRear = Math.round(34 - u * 5.0);
    const col = (x % 4 === 0) ? PAL.walnutLight : PAL.walnutMid;
    g.box(x, 43, zFront - 1, x, 45, zFront + 1, col, MAT_MATTE);
    g.box(x, 43, zRear - 1, x, 45, zRear + 1, col, MAT_MATTE);
    // Dark acoustic felt cushion strip atop each rail
    g.box(x, 46, zFront, x, 46, zFront, PAL.feltCord, MAT_FABRIC);
    g.box(x, 46, zRear, x, 46, zRear, PAL.feltCord, MAT_FABRIC);
  }
}

/**
 * 2. 12 graduated burnished-brass & rosewood-trimmed diatonic tone bars,
 *    7 elevated chromatic accidental bars, and 12 graduated brass resonator tubes.
 */
function buildToneBarsAndResonators(g) {
  const numBars = 12;
  const accidentalIndices = new Set([1, 2, 4, 5, 6, 8, 9]);

  // Horizontal brass resonator tie-strap rail anchoring all 12 tubes rigidly into the side frames
  g.box(8, 35, 20, 71, 37, 23, PAL.brassMid, MAT_METAL);
  g.box(8, 36, 20, 71, 36, 20, PAL.brassHighlight, MAT_METAL);
  g.box(8, 36, 23, 71, 36, 23, PAL.brassHighlight, MAT_METAL);

  for (let i = 0; i < numBars; i++) {
    const u = i / (numBars - 1); // 0 = lowest bass bar, 1 = highest treble bar
    const bx = Math.round(12 + u * 55);
    const z0 = Math.round(6 + u * 6.0);
    const z1 = Math.round(37 - u * 6.0);

    // 2a. Diatonic tone bar (y = 47..48): burnished brass center plate with rosewood/padauk end caps
    for (let z = z0; z <= z1; z++) {
      const isEndTrim = (z <= z0 + 1) || (z >= z1 - 1);
      const isPin = (z === z0 + 3) || (z === z1 - 3);
      for (let dx = -1; dx <= 1; dx++) {
        const x = bx + dx;
        if (isEndTrim) {
          g.box(x, 47, z, x, 48, z, (z === z0 || z === z1) ? PAL.padaukDark : PAL.padaukMid, MAT_MATTE);
        } else {
          const col = (dx === 0 && (i + z) % 2 === 0)
            ? PAL.brassHighlight
            : ((i % 2 === 0) ? PAL.brassBright : PAL.brassMid);
          g.box(x, 47, z, x, 48, z, col, MAT_METAL);
        }
      }
      // Dark silk suspension cord & iron nodal pin sitting atop nodal lines
      if (isPin) {
        g.set(bx, 49, z, PAL.feltCord, MAT_FABRIC);
      }
    }

    // 2b. Elevated chromatic sharp/flat accidental bar on upper rear half (y = 50..51)
    if (accidentalIndices.has(i)) {
      const ax = bx + 2;
      const az0 = z0 - 1;
      const az1 = Math.round((z0 + z1) * 0.50);
      // Small walnut bridge post anchoring accidental bar cleanly to the rear rail / diatonic frame
      g.box(ax, 46, az0 + 2, ax, 49, az0 + 3, PAL.walnutDark, MAT_MATTE);
      g.box(ax, 46, az1 - 2, ax, 49, az1 - 1, PAL.walnutDark, MAT_MATTE);
      for (let z = az0; z <= az1; z++) {
        const isCap = z === az0 || z === az1;
        const col = isCap ? PAL.brassBright : ((z % 3 === 0) ? PAL.padaukBright : PAL.padaukDark);
        const mat = isCap ? MAT_METAL : MAT_MATTE;
        g.box(ax - 1, 50, z, ax + 1, 51, z, col, mat);
      }
    }

    // 2c. Graduated cylindrical polished brass resonator tube hanging beneath each bar (z = 20..23)
    const tubeBot = Math.round(14 + Math.pow(u, 0.88) * 19);
    const tubeTop = 46;
    const isWideBass = i < 5;
    for (let y = tubeBot; y <= tubeTop; y++) {
      const isPlug = y <= tubeBot + 1;
      const isRim = y === tubeTop;
      const col = isPlug
        ? PAL.copperPlug
        : (isRim ? PAL.brassDark : (i % 2 === 0 ? PAL.brassBright : PAL.brassMid));
      g.box(bx - 1, y, 20, bx + 1, y, 23, col, MAT_METAL);
      if (isWideBass && !isPlug) {
        g.set(bx, y, 19, PAL.brassHighlight, MAT_METAL);
        g.set(bx, y, 24, PAL.brassHighlight, MAT_METAL);
      }
      // Subtle specular vertical highlight along front of resonator tube
      if (!isPlug && !isRim) {
        g.set(bx, y, 20, PAL.brassHighlight, MAT_METAL);
      }
    }
    // Connect resonator tube top directly into the diatonic bar underside so zero gap exists
    g.box(bx, 46, 21, bx, 47, 22, PAL.ironBolt, MAT_IRON);
  }
}

/**
 * 3. Pair of yarn-wrapped birch marimba mallets resting diagonally across the tone bars (y = 49..53).
 */
function buildMarimbaMallets(g) {
  // Left-hand cobalt-blue yarn mallet resting directly across bars (handle at x=20,z=32 -> head at x=42,z=20)
  strand(g, [[20, 49, 32], [40, 50, 21]], PAL.birchLight, 0, MAT_MATTE);
  strand(g, [[20, 49, 31], [39, 50, 20]], PAL.birchShaded, 0, MAT_MATTE);
  // Brass ferrule collar below mallet head
  g.box(39, 49, 20, 40, 51, 21, PAL.brassBright, MAT_METAL);
  // Plump hand-wound cobalt-blue yarn head (resting on top of tone bars at y = 49..53)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > 2.35) continue;
        const col = dy > 0
          ? ((dx + dz) % 2 === 0 ? PAL.yarnBlueLight : PAL.yarnBlueMid)
          : (dy < 0 ? PAL.yarnBlueDark : PAL.yarnBlueMid);
        g.set(42 + dx, 51 + dy, 20 + dz, col, MAT_FABRIC);
      }
    }
  }

  // Right-hand crimson-red yarn mallet crossing symmetrically (handle at x=54,z=30 -> head at x=31,z=22)
  strand(g, [[54, 49, 30], [33, 50, 22]], PAL.birchLight, 0, MAT_MATTE);
  strand(g, [[54, 49, 29], [34, 50, 21]], PAL.birchShaded, 0, MAT_MATTE);
  g.box(32, 49, 21, 33, 51, 22, PAL.brassBright, MAT_METAL);
  // Plump hand-wound crimson yarn head (y = 49..53)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > 2.35) continue;
        const col = dy > 0
          ? ((dx + dz) % 2 === 0 ? PAL.yarnRedLight : PAL.yarnRedMid)
          : (dy < 0 ? PAL.yarnRedDark : PAL.yarnRedMid);
        g.set(31 + dx, 51 + dy, 22 + dz, col, MAT_FABRIC);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  buildMarimbaFrame(g);
  buildToneBarsAndResonators(g);
  buildMarimbaMallets(g);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
