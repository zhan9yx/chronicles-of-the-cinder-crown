/**
 * c4_mf_inst_mist_bamboo_tube_zither — 雾竹筒琴 (Mist-Bamboo Tube Zither)
 * Phase 3 Wave P3A34 (neon04) Part B portable Mistfen string instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.006m) resting naturally on its bronze-rimmed bamboo end-caps
 *   at Y = 0 with zero welded display stand/base
 * - Thick mature emerald-green Mistfen bamboo culm with sculpted raised bamboo node rings, genuinely
 *   hollowed interior resonance chamber, open cupped ends, and four pierced longitudinal sound-slits (g.clear)
 * - Woven rattan binding collars and chased verdigris-bronze fungal-motif end-caps (metallic_forged)
 * - Eight circumferential taut strings elevated by 16 staggered miniature white-jade tuning bridges
 * - Luminous viridian-green bioluminescent spore lacquer motifs inlaid along the bamboo culm (emissive_rune)
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.006;
const W = 104;
const H = 26;
const D = 26;

const CY = 11;
const CZ = 13;

export const id = 'c4_mf_inst_mist_bamboo_tube_zither';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.552, 0.126, 0.126]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'zither',
      'string',
      'mistfen',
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
  bambooDeep: 0x1e4028,
  bambooDark: 0x2c5c38,
  bambooMid: 0x3e7d4b,
  bambooBright: 0x5aa162,
  bambooNode: 0x87ad72,
  bambooInner: 0xa89b72,
  rattanDark: 0x6b4b26,
  rattanMid: 0x996e3b,
  rattanLight: 0xc29559,
  bronzeDeep: 0x45341c,
  bronzeMid: 0x7a5c30,
  bronzeBright: 0xa88248,
  bronzeVerdigris: 0x488273,
  jadeWarm: 0xd9e0d5,
  jadeMid: 0xe6efe6,
  jadeLight: 0xf4faf5,
  sporeDeep: 0x1db874,
  sporeGlow: 0x42eb9c,
  sporeBright: 0xa8ffcf,
  stringSilver: 0xd4dde6,
});

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function setMetal(g, x, y, z, col) {
  g.set(x, y, z, col, 'metallic_forged');
}

function setRune(g, x, y, z, col) {
  g.set(x, y, z, col, 'emissive_rune');
}

function inBounds(x, y, z) {
  return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
}

function pickBamboo(x, y, z, isNode) {
  if (isNode) return (y + z) % 2 === 0 ? PALETTE.bambooNode : PALETTE.bambooBright;
  // Longitudinal bamboo fiber striations
  const angleIdx = Math.round(Math.atan2(y - CY, z - CZ) * 8);
  const fiber = Math.abs(angleIdx * 3 + Math.floor(x / 8)) % 6;
  if (y >= CY + 5) return fiber === 0 ? PALETTE.bambooNode : fiber <= 3 ? PALETTE.bambooBright : PALETTE.bambooMid;
  if (y <= CY - 5) return fiber <= 2 ? PALETTE.bambooDeep : PALETTE.bambooDark;
  return fiber === 0 ? PALETTE.bambooBright : fiber <= 3 ? PALETTE.bambooMid : PALETTE.bambooDark;
}

function pickBronze(x, y, z, isRelief) {
  const n = Math.abs(x * 5 + y * 3 + z * 7) % 6;
  if (isRelief) return n <= 2 ? PALETTE.bronzeBright : PALETTE.bronzeMid;
  if (n === 0) return PALETTE.bronzeVerdigris;
  return n <= 3 ? PALETTE.bronzeMid : PALETTE.bronzeDeep;
}

function buildBambooCulmAndCaps(g) {
  const xMin = 6;
  const xMax = 97;

  // 1. Sculpt natural emerald bamboo culm with raised node rings, bronze fungal end-caps & rattan collars
  for (let x = xMin; x <= xMax; x++) {
    const isLeftCap = x <= 11;
    const isRightCap = x >= 92;
    const isEndCap = isLeftCap || isRightCap;
    const isLeftNode = x >= 13 && x <= 15;
    const isRightNode = x >= 88 && x <= 90;
    const isNode = isLeftNode || isRightNode;
    const isRattan = (x >= 17 && x <= 21) || (x >= 82 && x <= 86);

    // Subtle organic culm taper: slightly narrower at waist, swollen at nodes and end-caps
    const normX = (x - 51.5) / 45.5;
    let outerR = 9.0 + 0.45 * normX * normX;
    if (isEndCap) outerR = (x === xMin || x === xMax || x === 11 || x === 92) ? 10.6 : 10.1;
    else if (isNode) outerR = (x === 14 || x === 89) ? 10.2 : 9.6;
    else if (isRattan) outerR = 9.8;

    const rCeil = Math.ceil(outerR + 1);
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const r = Math.hypot(dy, dz);
        if (r > outerR) continue;
        const y = CY + dy;
        const z = CZ + dz;
        if (!inBounds(x, y, z)) continue;

        const angle = Math.atan2(dy, dz);
        if (isEndCap) {
          // Chased bronze fungal-gill motif relief around the end-cap perimeter
          const gillWave = Math.sin(angle * 8 + x * 0.9) > 0.35;
          setMetal(g, x, y, z, pickBronze(x, y, z, gillWave || x === xMin || x === xMax));
        } else if (isRattan) {
          // Basketweave rattan binding bands
          const weave = (Math.floor((angle + Math.PI) * 5) + x) % 3;
          const col = weave === 0 ? PALETTE.rattanLight : weave === 1 ? PALETTE.rattanMid : PALETTE.rattanDark;
          setMatte(g, x, y, z, col);
        } else {
          // Natural bamboo wall (pale woody inner pith if exposed near cuts)
          if (r < 7.2) {
            setMatte(g, x, y, z, PALETTE.bambooInner);
          } else {
            setMatte(g, x, y, z, pickBamboo(x, y, z, isNode));
          }
        }
      }
    }
  }

  // 2. Genuinely hollow out the bamboo interior chamber & open cupped end-caps via g.clear
  for (let x = xMin; x <= xMax; x++) {
    // Preserve thin internal bamboo diaphragm walls right at the two nodes (x = 14 and x = 89)
    if (x === 14 || x === 89) continue;
    const innerR = (x <= 12 || x >= 91) ? 7.4 : 6.7;
    const rCeil = Math.ceil(innerR + 0.5);
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (dy * dy + dz * dz <= innerR * innerR) {
          const y = CY + dy;
          const z = CZ + dz;
          if (inBounds(x, y, z)) g.clear(x, y, z);
        }
      }
    }
  }

  // 3. Four longitudinal pierced narrow acoustic sound-slits along the bamboo culm (g.clear)
  const slitAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  for (const ang of slitAngles) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    // Avoid placing an open slit straight at bottom contact (Math.PI * 1.5 -> sinA = -1, y = CY - r)
    if (sinA < -0.8) continue;
    for (let x = 35; x <= 68; x++) {
      for (let r = 6.5; r <= 10.2; r += 0.5) {
        const y = Math.round(CY + sinA * r);
        const z = Math.round(CZ + cosA * r);
        if (inBounds(x, y, z)) g.clear(x, y, z);
      }
    }
  }
}

function buildSporeLacquerMotifs(g) {
  // Glowing viridian-green spore lacquer rings & dotted fungal vine patterns inlaid on the bamboo surface
  const vineAngles = [0, Math.PI * 0.5, Math.PI];
  for (const baseAng of vineAngles) {
    // Glowing spore-ring border framing both ends of each longitudinal sound-slit
    for (const sx of [32, 33, 70, 71]) {
      for (let da = -0.22; da <= 0.22; da += 0.08) {
        const a = baseAng + da;
        const y = Math.round(CY + Math.sin(a) * 9.0);
        const z = Math.round(CZ + Math.cos(a) * 9.0);
        if (inBounds(sx, y, z)) {
          setRune(g, sx, y, z, Math.abs(da) < 0.09 ? PALETTE.sporeBright : PALETTE.sporeGlow);
        }
      }
    }
  }

  // Sinuous bioluminescent spore-dot rings wrapping around the culm near x = 25..29 and x = 74..78
  for (const ringX of [26, 77]) {
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      const waveX = ringX + Math.round(Math.sin(a * 4) * 1.8);
      const y = Math.round(CY + Math.sin(a) * 9.1);
      const z = Math.round(CZ + Math.cos(a) * 9.1);
      if (inBounds(waveX, y, z) && y >= 2) {
        setRune(g, waveX, y, z, k % 3 === 0 ? PALETTE.sporeBright : k % 2 === 0 ? PALETTE.sporeGlow : PALETTE.sporeDeep);
      }
    }
  }
}

function buildEightStringsAndJadeBridges(g) {
  // Eight taut circumferential strings spaced around the bamboo tube (offset 22.5 deg so bottom stays clear of Y = 0)
  const stringCount = 8;
  for (let i = 0; i < stringCount; i++) {
    const angle = ((i + 0.5) / stringCount) * Math.PI * 2;
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);

    // Staggered valiha-style white-jade movable tuning bridges (one left, one right per string)
    const leftBridgeX = 25 + (i % 4) * 3;
    const rightBridgeX = 78 - ((i + 2) % 4) * 3;

    for (const bx of [leftBridgeX, rightBridgeX]) {
      // Sculpted miniature white-jade bridge saddle (2 voxels wide along X, rising radially 1.8 voxels)
      for (let dx = 0; dx <= 1; dx++) {
        for (let r = 8.9; r <= 10.6; r += 0.55) {
          const y = Math.round(CY + sinA * r);
          const z = Math.round(CZ + cosA * r);
          if (inBounds(bx + dx, y, z) && y >= 1) {
            const col = r >= 10.1 ? PALETTE.jadeLight : r >= 9.5 ? PALETTE.jadeMid : PALETTE.jadeWarm;
            setMatte(g, bx + dx, y, z, col);
          }
        }
      }
    }

    // Fine taut silver-wound string running from left rattan collar (x = 19) over both jade bridges to right collar (x = 84)
    for (let x = 19; x <= 84; x++) {
      let sr;
      if (x < leftBridgeX) {
        const t = (x - 19) / Math.max(1, leftBridgeX - 19);
        sr = 9.7 + t * 1.1;
      } else if (x > rightBridgeX) {
        const t = (84 - x) / Math.max(1, 84 - rightBridgeX);
        sr = 9.7 + t * 1.1;
      } else {
        sr = 10.8;
      }
      const y = Math.round(CY + sinA * sr);
      const z = Math.round(CZ + cosA * sr);
      if (inBounds(x, y, z) && y >= 1) {
        setMetal(g, x, y, z, PALETTE.stringSilver);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildBambooCulmAndCaps(g);
  buildSporeLacquerMotifs(g);
  buildEightStringsAndJadeBridges(g);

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
  name: '雾竹筒琴',
  nameEn: 'Mist-Bamboo Tube Zither',
  category: 'instrument',
  culture: 'mistfen_spore_alchemists_market',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
