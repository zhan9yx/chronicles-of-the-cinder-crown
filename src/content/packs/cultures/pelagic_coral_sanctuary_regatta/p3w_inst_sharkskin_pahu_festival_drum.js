/**
 * c4_pi_inst_sharkskin_pahu_festival_drum — 鲨皮帕胡节庆鼓 (Sharkskin Pahu Festival Drum)
 * Phase 3 Wave P3A35 (neon04) Part B portable Pelagic Coral Sanctuary percussion instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m human scale (VS = 0.008m) resting directly on its wave-carved integral coconut-wood
 *   footed arches at Y = 0 with zero welded display stand/plinth
 * - Traditional Pelagic carved coconut-palm wood pahu drum shell with fibrous palm grain, hollowed
 *   upper acoustic bowl, and six genuinely pierced lower arch windows (g.clear) framed by ocean-wave motifs
 * - Taut pebbled ash-white sharkskin drumhead stretched over the upper rim with rolled rawhide collar
 * - Crisscross braided coir (coconut-husk) sennit tension lashing net with upper and waist cinch-rings
 * - Shimmering mother-of-pearl and coral-nacre shell inlays (iridescent_scale) studding the wave band
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.008;
const W = 46;
const H = 78;
const D = 46;

const CX = 23;
const CZ = 23;

export const id = 'c4_pi_inst_sharkskin_pahu_festival_drum';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.312, 0.576, 0.312]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'pahu_drum',
      'percussion',
      'pelagic_isles',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  cocoDeep: 0x301b11,
  cocoDark: 0x4a2b1b,
  cocoMid: 0x693f27,
  cocoWarm: 0x875436,
  cocoSpeck: 0x3b2214,
  sharkLight: 0xd9d7cf,
  sharkMid: 0xbcbab0,
  sharkGrey: 0x9c9b92,
  sharkEdge: 0x858074,
  coirDark: 0x6e4f28,
  coirMid: 0x99703a,
  coirLight: 0xc29659,
  nacrePearl: 0xe8f3f5,
  nacreAqua: 0x8ad6d1,
  nacreTeal: 0x49a3b0,
  nacreCoral: 0xebb5a9,
});

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function setNacre(g, x, y, z, col) {
  g.set(x, y, z, col, 'iridescent_scale');
}

function inBounds(x, y, z) {
  return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
}

function pickCoconutWood(x, y, z) {
  // Fibrous vertical speckled grain characteristic of carved coconut palm wood
  const speck = Math.abs(x * 7 + z * 11 + Math.floor(y / 3) * 5) % 9;
  if (speck === 0) return PALETTE.cocoSpeck;
  if (speck === 1) return PALETTE.cocoDeep;
  if (y > 46 && speck <= 4) return PALETTE.cocoWarm;
  return speck <= 5 ? PALETTE.cocoMid : PALETTE.cocoDark;
}

function pickSharkskin(x, z) {
  // Pebbled shagreen grain across the stretched ash-white sharkskin drumhead
  const r = Math.hypot(x - CX, z - CZ);
  const grain = Math.abs(x * 13 + z * 19 + (x * z)) % 7;
  if (r > 15.5) return grain <= 2 ? PALETTE.sharkEdge : PALETTE.sharkGrey;
  if (grain === 0) return PALETTE.sharkGrey;
  return grain <= 3 ? PALETTE.sharkLight : PALETTE.sharkMid;
}

/**
 * Outer radius profile of the carved coconut-wood pahu drum shell for y in [0, 70].
 */
function drumOuterRadius(y) {
  if (y <= 32) {
    // Lower arched base: gently flares down from waist (r=15.0 at y=32) to footed wave rim (r=17.4 at y=0)
    const u = (32 - y) / 32;
    return 15.0 + 2.4 * Math.pow(u, 1.35);
  }
  // Upper goblet drum body: swells gracefully from waist (r=15.0 at y=32) to drumhead rim (r=17.8 at y=70)
  const u = (y - 32) / 38;
  return 15.0 + 2.8 * Math.sin(u * Math.PI * 0.55);
}

function buildCoconutDrumShell(g) {
  // 1. Sculpt full outer coconut-wood pahu shell (y = 0..70)
  for (let y = 0; y <= 70; y++) {
    const outerR = drumOuterRadius(y);
    const isWaistBand = y >= 29 && y <= 34;
    const isBottomWave = y >= 0 && y <= 4;
    const rCeil = Math.ceil(outerR + 2);

    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const r = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);

        // Carved ocean-wave relief ridges along waist and bottom foot-ring
        let localR = outerR;
        if (isWaistBand) {
          const wave = Math.sin(angle * 12 + y * 0.65);
          localR += wave > 0.2 ? 0.85 : 0.25;
        } else if (isBottomWave) {
          const wave = Math.sin(angle * 12 - y * 0.65);
          localR += wave > 0.2 ? 0.75 : 0.15;
        }

        if (r > localR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        // Iridescent mother-of-pearl wave chevrons inlaid into the waist & bottom bands
        if (isWaistBand && r >= localR - 1.1 && (y === 31 || y === 32)) {
          const crest = Math.sin(angle * 12);
          if (crest > 0.62) {
            setNacre(g, x, y, z, y === 32 ? PALETTE.nacrePearl : PALETTE.nacreAqua);
            continue;
          }
        }
        if (isBottomWave && r >= localR - 1.1 && y === 2) {
          const crest = Math.sin(angle * 6 + Math.PI / 6);
          if (crest > 0.72) {
            setNacre(g, x, y, z, PALETTE.nacreCoral);
            continue;
          }
        }

        setMatte(g, x, y, z, pickCoconutWood(x, y, z));
      }
    }
  }

  // 2. Hollow both the upper acoustic chamber (y = 35..69) and lower arch cavity (y = 0..31) via g.clear
  // Preserves the traditional solid wooden septum/resonance floor at y = 32..34
  for (let y = 0; y <= 69; y++) {
    if (y >= 32 && y <= 34) continue;
    const innerR = drumOuterRadius(y) - 2.6;
    const rCeil = Math.ceil(innerR + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (dx * dx + dz * dz <= innerR * innerR) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // 3. Carve six genuinely pierced open ocean-wave arch windows through the lower drum base (y = 5..26) via g.clear
  const archCount = 6;
  for (let y = 4; y <= 27; y++) {
    const outerR = drumOuterRadius(y) + 2.0;
    const rCeil = Math.ceil(outerR);
    // Arch opening narrows cleanly into a rounded Romanesque/wave crown near y = 26
    const archHalfAngle = y <= 18
      ? 0.31
      : 0.31 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 18) / 8.5, 2)));

    if (archHalfAngle <= 0.02) continue;

    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const r = Math.hypot(dx, dz);
        if (r < 11.0 || r > outerR) continue;
        let ang = Math.atan2(dz, dx);
        if (ang < 0) ang += Math.PI * 2;
        const sector = (Math.PI * 2) / archCount;
        const localAng = ((ang % sector) + sector) % sector - sector * 0.5;
        if (Math.abs(localAng) <= archHalfAngle) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // 4. Stud each of the six carved lower pillars with vertical iridescent mother-of-pearl accents
  for (let k = 0; k < archCount; k++) {
    const pillarAng = (k / archCount) * Math.PI * 2;
    for (const py of [10, 16, 22]) {
      const r = drumOuterRadius(py) + 0.1;
      const px = Math.round(CX + Math.cos(pillarAng) * r);
      const pz = Math.round(CZ + Math.sin(pillarAng) * r);
      if (inBounds(px, py, pz)) {
        setNacre(g, px, py, pz, py === 16 ? PALETTE.nacrePearl : PALETTE.nacreTeal);
      }
    }
  }
}

function buildSharkskinHead(g) {
  // Stretched pebbled ash-white sharkskin drumhead across top rim (y = 70..71)
  const rimR = drumOuterRadius(70);
  const rCeil = Math.ceil(rimR + 1.5);
  for (let dx = -rCeil; dx <= rCeil; dx++) {
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      const r = Math.hypot(dx, dz);
      const x = CX + dx;
      const z = CZ + dz;
      if (r <= rimR + 0.5) {
        setMatte(g, x, 70, z, pickSharkskin(x, z));
        if (r <= rimR - 0.3) {
          setMatte(g, x, 71, z, pickSharkskin(x, z));
        }
      }
      // Rolled rawhide sharkskin collar folded down over the upper lip (y = 66..70)
      if (r >= rimR - 0.3 && r <= rimR + 0.9) {
        for (let y = 66; y <= 70; y++) {
          const edgeCol = y === 66 ? PALETTE.sharkEdge : (x + z + y) % 2 === 0 ? PALETTE.sharkGrey : PALETTE.sharkMid;
          setMatte(g, x, y, z, edgeCol);
        }
      }
    }
  }
}

function buildCoirLashingNet(g) {
  // 1. Horizontal braided coir tension cinch-rings at upper lip (y = 66..67) and waist (y = 33..35)
  for (const [y0, y1] of [[66, 67], [33, 35]]) {
    for (let y = y0; y <= y1; y++) {
      const baseR = drumOuterRadius(y) + 1.0;
      const steps = 128;
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const x = Math.round(CX + Math.cos(ang) * baseR);
        const z = Math.round(CZ + Math.sin(ang) * baseR);
        if (!inBounds(x, y, z)) continue;
        const braid = (i + y * 2) % 3;
        const col = braid === 0 ? PALETTE.coirLight : braid === 1 ? PALETTE.coirMid : PALETTE.coirDark;
        setMatte(g, x, y, z, col);
      }
    }
  }

  // 2. Crisscross braided coconut-husk coir sennit lashing cords (12 clockwise + 12 counter-clockwise)
  const strands = 12;
  const yStart = 35;
  const yEnd = 66;
  const sweepAngle = (Math.PI * 2) / strands; // each diagonal crosses one full sector

  for (let s = 0; s < strands; s++) {
    const baseAng = (s / strands) * Math.PI * 2;
    for (const dir of [-1, 1]) {
      const steps = 44;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = Math.round(yStart + t * (yEnd - yStart));
        const ang = baseAng + dir * t * sweepAngle;
        const r = drumOuterRadius(y) + 0.85;
        const x = Math.round(CX + Math.cos(ang) * r);
        const z = Math.round(CZ + Math.sin(ang) * r);
        if (inBounds(x, y, z)) {
          const twist = (i + s) % 3;
          const col = twist === 0 ? PALETTE.coirLight : twist === 1 ? PALETTE.coirMid : PALETTE.coirDark;
          setMatte(g, x, y, z, col);
        }
      }
    }

    // Small iridescent pearl-shell knot beads lashed at the waist tie-points (y = 34)
    const knotR = drumOuterRadius(34) + 1.5;
    const kx = Math.round(CX + Math.cos(baseAng) * knotR);
    const kz = Math.round(CZ + Math.sin(baseAng) * knotR);
    if (inBounds(kx, 34, kz)) {
      setNacre(g, kx, 34, kz, s % 2 === 0 ? PALETTE.nacrePearl : PALETTE.nacreAqua);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildCoconutDrumShell(g);
  buildSharkskinHead(g);
  buildCoirLashingNet(g);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(
    assetId,
    g,
    {
      ...ctx,
      lodLevel: lod,
      lodStep: lod >= 1 ? 2 : 1,
    },
    {
      atomicSpec,
      groundOffsetY: 0,
    },
  );
  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id,
  name: '鲨皮帕胡节庆鼓',
  nameEn: 'Sharkskin Pahu Festival Drum',
  category: 'instrument',
  culture: 'pelagic_coral_sanctuary_regatta',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
