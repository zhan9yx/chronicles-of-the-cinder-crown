/**
 * @file src/content/packs/cultures/pelagic_eight_isles/p3w_wep_obsidian_tooth_shark_paddle_club.js
 * Wave P3A31 - Portable Weapon (AtomicSpec v1 `item`):
 * `c3_pi_wep_obsidian_tooth_shark_paddle_club` - 黑曜鲨齿桨形战棍
 * (Obsidian-Tooth Shark Paddle Club).
 *
 * Sculpted at 7mm voxel resolution (<= 0.008m, ~1.12m Pelagic Eight Isles war club
 * resting directly on its carved pommel & braided lanyard base at Y = 0 - NO welded base):
 *  - Broad oar-paddle carved deep-brown ironwood body with raised central keel ridge,
 *    flared pommel with pierced lanyard eyelet, and braided coconut-coir cord grip &
 *    wrist-loop lanyard (`尾环挂绳`).
 *  - Alternating double rows of volcanic glossy black obsidian blades (`metallic_forged`)
 *    and serrated ivory-white shark teeth embedded and coir-lashed along both flanks.
 *  - Shimmering mother-of-pearl (`iridescent_scale`) pelagic wave & shark-totem inlays
 *    carved along both paddle faces and shoulder collar.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_pi_wep_obsidian_tooth_shark_paddle_club';
export const entryId = id;

const VS = 0.007; // 7mm island artisan craft (<= 0.008m)
const DIM_X = 48; // 0.336m grid span
const DIM_Y = 166; // 1.162m grid span
const DIM_Z = 22; // 0.154m grid span
const CX = 24;
const CZ = 11;

const MAT_OBSIDIAN = 'glass';
const MAT_PEARL = 'scale';
const MAT_WOOD = 'timber';
const MAT_COIR = 'fabric';
const MAT_TOOTH = 'plaster';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.273, 1.127, 0.063]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'club',
      'paddle_club',
      'pelagic_isles',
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

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function pickPalette(palette, t) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(t * palette.length)));
  return palette[idx];
}

// Deep tropical ironwood (`深褐铁木`)
const WOOD_DEEP = 0x26160e;
const WOOD_DARK = 0x3b2317;
const WOOD_MID = 0x523221;
const WOOD_WARM = 0x69422c;
const WOOD_LIGHT = 0x7d5036;
const WOOD_PAL = [WOOD_DEEP, WOOD_DARK, WOOD_MID, WOOD_WARM, WOOD_LIGHT];

// Braided coconut-coir cord (`椰棕编绳`)
const COIR_SEAM = 0x694c2f;
const COIR_DARK = 0x8a6741;
const COIR_MID = 0xa88154;
const COIR_LIGHT = 0xc49c6c;
const COIR_PAL = [COIR_DARK, COIR_MID, COIR_LIGHT];

// Ivory-white shark teeth (`白鲨牙`)
const TOOTH_ROOT = 0xb5aa93;
const TOOTH_MID = 0xded5c1;
const TOOTH_LIGHT = 0xefe9db;
const TOOTH_EDGE = 0xfaf7f0;

// Glossy volcanic obsidian (`黑曜石`)
const OBS_DEEP = 0x12151d;
const OBS_DARK = 0x202636;
const OBS_MID = 0x354059;
const OBS_GLINT = 0x637699;

// Mother-of-pearl pelagic totem inlays (`珍珠母贝`)
const PEARL_AQUA = 0x9cd4db;
const PEARL_MINT = 0xc9f0eb;
const PEARL_LILAC = 0xe3dcf5;
const PEARL_WHITE = 0xf2faf8;
const PEARL_PAL = [PEARL_AQUA, PEARL_MINT, PEARL_LILAC, PEARL_WHITE];

function paddleHalfWidthAt(y) {
  if (y < 6) return 0;
  if (y <= 17) {
    // Flared carved whale-tail pommel with pierced lanyard eyelet
    const t = (y - 6) / 11;
    return 4.6 - Math.sin(t * Math.PI * 0.72) * 1.4 + (1 - t) * 1.0;
  }
  if (y <= 56) {
    // Slender ergonomic oval grip handle
    const t = (y - 17) / 39;
    return 2.75 + Math.sin(t * Math.PI) * 0.25 + t * 0.45;
  }
  if (y <= 70) {
    // Graceful flared shoulder transition into broad war-paddle
    const t = (y - 56) / 14;
    return 3.2 + Math.pow(t, 1.15) * 7.8;
  }
  if (y <= 136) {
    // Broad sweeping oar-paddle striking body
    const t = (y - 70) / 66;
    return 11.0 + Math.sin(t * Math.PI * 0.88) * 3.8;
  }
  if (y <= 159) {
    // Rounded spear-oar tip crowning the paddle
    const t = (y - 136) / 23;
    return Math.max(0.6, 12.2 * Math.sqrt(Math.max(0, 1 - t * t)));
  }
  return 0;
}

function sculptPaddleClub(g) {
  // ---------------------------------------------------------------------------
  // 1. Braided Coconut-Coir Pommel Wrist-Lanyard Loop (`尾环挂绳`, y = 0..12)
  //    Passes cleanly through the pierced pommel eyelet and touches Y = 0
  // ---------------------------------------------------------------------------
  const loopCy = 5.5;
  const loopRy = 5.4;
  const loopRx = 3.6;
  for (let a = 0; a < 72; a++) {
    const ang = (a / 72) * Math.PI * 2;
    const lx = Math.round(CX + Math.cos(ang) * loopRx);
    const ly = Math.round(loopCy + Math.sin(ang) * loopRy);
    const lz = Math.round(CZ + Math.sin(ang * 2) * 1.2);
    if (ly < 0) continue;
    const col = a % 4 === 0 ? COIR_SEAM : a % 2 === 0 ? COIR_LIGHT : COIR_MID;
    g.set(lx, ly, lz, col, MAT_COIR);
    if (a % 2 === 0 && ly >= 1) {
      g.set(lx, ly, lz + (ang < Math.PI ? 1 : -1), COIR_DARK, MAT_COIR);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Carved Deep-Brown Ironwood Paddle Body, Pommel & Coir Grip (y = 6..159)
  // ---------------------------------------------------------------------------
  for (let y = 6; y <= 159; y++) {
    const halfW = paddleHalfWidthAt(y);
    if (halfW <= 0) continue;

    const inGripWrap = y >= 21 && y <= 51;
    const inShoulderLash = y >= 55 && y <= 65;

    // Cross-sectional thickness: fuller oval at grip, lenticular diamond-ridge on paddle
    let centerThick = 2.8;
    if (y <= 17) centerThick = 3.1;
    else if (y <= 56) centerThick = inGripWrap ? 3.25 : 2.8;
    else if (y <= 70) centerThick = inShoulderLash ? 3.5 : 3.2;
    else centerThick = 3.45 - ((y - 70) / 89) * 1.15;

    const xCeil = Math.ceil(halfW + 0.5);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      const adx = Math.abs(dx);
      if (adx > halfW) continue;

      // Pierced circular lanyard eyelet through the flared pommel (y = 9..13)
      if (y >= 9 && y <= 13 && Math.hypot(dx, y - 11) <= 1.7) continue;

      const edgeRatio = adx / Math.max(0.6, halfW);
      // Raised central keel ridge on the broad paddle face
      let localThick;
      if (y >= 66) {
        const keel = Math.max(0, 1 - edgeRatio * 1.35) * 0.85;
        localThick = Math.max(0.85, centerThick * (1 - edgeRatio * 0.72) + keel);
      } else {
        localThick = Math.max(0.9, centerThick * Math.sqrt(Math.max(0.08, 1 - edgeRatio * edgeRatio)));
      }

      const zSpan = Math.max(0, Math.round(localThick));
      const x = CX + dx;

      for (let dz = -zSpan; dz <= zSpan; dz++) {
        const z = CZ + dz;
        const n = hash3(x, y, z);
        const onFace = Math.abs(dz) === zSpan;

        if (inGripWrap || inShoulderLash) {
          // Tightly woven coconut-coir cord lashing with diagonal herringbone pattern
          const ang = Math.atan2(dz, dx);
          const helixA = ((y * 0.65 + (ang / Math.PI) * 1.6) % 2.2 + 2.2) % 2.2;
          const isSeam = helixA < 0.36;
          // Mother-of-pearl diamond studs inlaid into the shoulder lashing collar
          const isShoulderPearl =
            inShoulderLash &&
            onFace &&
            y >= 58 &&
            y <= 62 &&
            Math.abs(dx) + Math.abs(y - 60) <= 2;

          if (isShoulderPearl) {
            g.set(x, y, z, pickPalette(PEARL_PAL, (y + dx) % 4 / 4), MAT_PEARL);
          } else if (isSeam) {
            g.set(x, y, z, COIR_SEAM, MAT_COIR);
          } else {
            g.set(x, y, z, pickPalette(COIR_PAL, 0.2 + n * 0.78), MAT_COIR);
          }
        } else {
          // Carved deep-brown ironwood with mother-of-pearl pelagic totem motifs
          const grain = Math.sin(y * 0.14 + dx * 0.9 - dz * 1.1) * 0.5 + 0.5;
          let isPearl = false;
          let isCoirRim = false;

          if (onFace && y >= 72 && y <= 148) {
            // Central vertical pearl spine dots & wave-chevron totem motif
            const wavePhase = ((y - 72) % 16);
            const chevronX = Math.round(2 + Math.abs(wavePhase - 8) * 0.65);
            const isSpineDiamond =
              adx <= 1 && (wavePhase === 0 || wavePhase === 1 || (adx === 0 && wavePhase === 8));
            const isWaveChevron =
              Math.abs(adx - chevronX) <= 0.6 && adx <= halfW - 3.0 && wavePhase % 2 === 0;
            // Twin shark-eye pearl rings at upper paddle chest (y = 122..130)
            const eyeDist = Math.hypot(adx - 4.2, y - 126);
            const isSharkEye = eyeDist >= 1.5 && eyeDist <= 2.6;

            isPearl = isSpineDiamond || isWaveChevron || isSharkEye;

            // Coconut-coir lashing rim cord securing the tooth sockets along the paddle flanks
            if (y <= 144 && edgeRatio >= 0.82 && (y % 5 === 0 || y % 5 === 1)) {
              isCoirRim = true;
            }
          }

          // Pommel pearl inlay dots flanking the eyelet
          if (onFace && y >= 10 && y <= 12 && adx === 3) {
            isPearl = true;
          }

          if (isPearl) {
            const pt = ((y * 0.13 + adx * 0.27 + n * 0.35) % 1 + 1) % 1;
            g.set(x, y, z, pickPalette(PEARL_PAL, pt), MAT_PEARL);
          } else if (isCoirRim) {
            g.set(x, y, z, n > 0.45 ? COIR_LIGHT : COIR_MID, MAT_COIR);
          } else {
            g.set(x, y, z, pickPalette(WOOD_PAL, grain * 0.65 + n * 0.35), MAT_WOOD);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Alternating Rows of Glossy Obsidian Blades & White Shark Teeth
  //    (`两侧嵌入两排锯齿状黑曜石与白鲨牙利齿`, 7 pairs = 14 teeth per flank)
  // ---------------------------------------------------------------------------
  const toothCentersY = [74, 80, 86, 92, 98, 104, 110, 116, 122, 128, 134, 140];
  for (const side of [-1, 1]) {
    for (let idx = 0; idx < toothCentersY.length; idx++) {
      const cy = toothCentersY[idx];
      const isObsidian = idx % 2 === 0;
      const baseHalfW = paddleHalfWidthAt(cy);
      // Obsidian blades project slightly farther with jagged prismatic facet;
      // white shark teeth curve slightly downward with triangular serrated tip
      const toothLen = isObsidian ? 5.2 : 4.6;
      const toothHalfBaseY = isObsidian ? 2.3 : 2.1;

      // Coir lashing knot right at the tooth socket rim
      const rimX = Math.round(CX + side * (baseHalfW - 0.5));
      for (let dz = -1; dz <= 1; dz++) {
        g.set(rimX, cy, CZ + dz, dz === 0 ? COIR_LIGHT : COIR_DARK, MAT_COIR);
      }

      // Sculpt each embedded tooth projecting outward along +side * X
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps; // 0 at embedded wood rim -> 1 at razor tooth tip
        const px = CX + side * (baseHalfW - 0.6 + f * toothLen);
        // Slight vicious backward sweep toward the wielder
        const pyCenter = cy - f * (isObsidian ? 1.0 : 1.5);
        const curHalfY = Math.max(0.45, toothHalfBaseY * (1 - Math.pow(f, 0.9)));
        const curHalfZ = Math.max(0.35, (isObsidian ? 1.15 : 1.05) * (1 - f * 0.8));

        const ySpan = Math.ceil(curHalfY);
        const zSpan = Math.max(0, Math.round(curHalfZ));
        const gx = Math.round(px);

        for (let dy = -ySpan; dy <= ySpan; dy++) {
          if (Math.abs(dy) > curHalfY) continue;
          const gy = Math.round(pyCenter + dy);
          for (let dz = -zSpan; dz <= zSpan; dz++) {
            const gz = CZ + dz;
            const n = hash3(gx, gy, gz);
            if (isObsidian) {
              // Glossy volcanic black glass with razor fracture edge glint
              const isEdge = f > 0.72 || Math.abs(dy) >= curHalfY - 0.65;
              const col = isEdge
                ? (f > 0.86 ? OBS_GLINT : OBS_MID)
                : (n > 0.5 ? OBS_DARK : OBS_DEEP);
              g.set(gx, gy, gz, col, MAT_OBSIDIAN);
            } else {
              // Serrated ivory-white shark tooth
              const col =
                f < 0.25
                  ? TOOTH_ROOT
                  : f > 0.78
                    ? TOOTH_EDGE
                    : (n > 0.45 ? TOOTH_LIGHT : TOOTH_MID);
              g.set(gx, gy, gz, col, MAT_TOOTH);
            }
          }
        }
      }
    }
  }

  // Crown obsidian-and-pearl striker crest at the very top of the paddle (y = 157..161)
  for (let dx = -2; dx <= 2; dx++) {
    const h = 2 - Math.abs(dx);
    for (let dy = 0; dy <= h; dy++) {
      g.set(CX + dx, 158 + dy, CZ, dy === h ? OBS_GLINT : OBS_DARK, MAT_OBSIDIAN);
    }
  }
}

function computeMinY(root, handle) {
  let minY = Infinity;
  const walk = (node, offsetY) => {
    if (!node) return;
    const py = offsetY + (typeof node.position?.y === 'number' ? node.position.y : (Array.isArray(node.position) ? node.position[1] : 0));
    if (Array.isArray(node.buffers)) {
      for (const b of node.buffers) {
        if (b?.bounds?.min && Number.isFinite(b.bounds.min.y)) {
          const v = py + b.bounds.min.y;
          if (v < minY) minY = v;
        } else if (b?.positions) {
          const p = b.positions;
          for (let i = 1; i < p.length; i += 3) {
            const v = py + p[i];
            if (v < minY) minY = v;
          }
        }
      }
    }
    const arr = node.geometry?.attributes?.position?.array;
    if (arr) {
      for (let i = 1; i < arr.length; i += 3) {
        const v = py + arr[i];
        if (v < minY) minY = v;
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child, py);
    }
  };
  walk(root, 0);
  if (!Number.isFinite(minY) && Number.isFinite(handle?.bounds?.min?.y)) {
    minY = handle.bounds.min.y;
  }
  return minY;
}

function alignFloorToZero(handle) {
  const root = handle?.mesh ?? handle?.group ?? handle;
  if (!root || !root.isObject3D) return;
  const minY = computeMinY(root, handle);
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6 && root.position && typeof root.position.y === 'number') {
    root.position.y -= minY;
    root.updateMatrixWorld?.(true);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = [MAT_WOOD];
  g._matIndexByKey = new Map([[MAT_WOOD, 1]]);

  sculptPaddleClub(g);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  entryId,
  name: '黑曜鲨齿桨形战棍',
  englishName: 'Obsidian-Tooth Shark Paddle Club',
  category: 'weapon',
  subcategory: 'paddle_club',
  culture: 'pelagic_eight_isles',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
